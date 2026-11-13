from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel
import secrets
from datetime import datetime

from app.database import engine
from app.models import Matricula, Clase, Curso, Usuario, Resena
from app.deps import get_usuario_actual, verificar_rol, crear_notificacion

router = APIRouter()

class MatriculaBody(BaseModel):
    clase_id: int

@router.post("/matriculas")
def crear_matricula(clase_id: int = None, datos: MatriculaBody = None, usuario: dict = Depends(verificar_rol(["estudiante"])), background_tasks: BackgroundTasks = BackgroundTasks()):
    cid = clase_id if clase_id is not None else (datos.clase_id if datos else None)
    if cid is None:
        raise HTTPException(status_code=422, detail="Falta el identificador de la clase")
    db = Session(bind=engine)
    try:
        clase = db.query(Clase).filter(Clase.id == cid, Clase.activo == True, Clase.estado == "publicada").with_for_update().first()
        if not clase:
            raise HTTPException(status_code=404, detail="Clase no encontrada, no publicada o inactiva")

        if db.query(Matricula).filter(Matricula.estudiante_id == usuario["id"], Matricula.clase_id == cid, Matricula.estado.in_(["activa", "pendiente_pago"])).first():
            raise HTTPException(status_code=400, detail="Ya tienes una matrícula activa o pendiente en esta clase")

        es_gratis = float(clase.precio) == 0.0
        estado_inicial = "activa" if es_gratis else "pendiente_pago"

        ocupados = db.query(Matricula).filter(Matricula.clase_id == cid, Matricula.estado.in_(["activa", "pendiente_pago"])).count()
        if ocupados >= clase.cupo_maximo:
            raise HTTPException(status_code=400, detail="No hay cupos disponibles")

        nueva = Matricula(
            estudiante_id=usuario["id"],
            clase_id=cid,
            estado=estado_inicial
        )
        db.add(nueva)
        db.commit()
        db.refresh(nueva)

        if es_gratis:
            from app.correo import enviar_correo
            background_tasks.add_task(
                enviar_correo,
                usuario["correo"],
                "Matrícula Confirmada",
                f"Te has matriculado exitosamente en la clase #{cid}. Enlace virtual: {clase.enlace_virtual or 'N/A'}"
            )

        clase_obj = db.query(Clase).filter(Clase.id == cid).first()
        if clase_obj and clase_obj.docente_id != usuario["id"]:
            crear_notificacion(
                db, clase_obj.docente_id,
                "Nuevo estudiante inscrito",
                f"{usuario['nombres']} {usuario['apellidos']} se inscribió en tu clase #{cid}.",
                "matricula"
            )

        return {
            "mensaje": "Matrícula registrada correctamente",
            "id": nueva.id,
            "matricula_id": nueva.id,
            "estado": nueva.estado,
            "requiere_pago": not es_gratis,
            "precio": float(clase.precio)
        }
    finally:
        db.close()

@router.get("/matriculas/mis-matriculas")
def listar_mis_matriculas(usuario: dict = Depends(verificar_rol(["estudiante"]))):
    db = Session(bind=engine)
    try:
        mats = db.query(Matricula, Clase, Curso, Usuario).join(Clase, Matricula.clase_id == Clase.id).join(Curso, Clase.curso_id == Curso.id).join(Usuario, Clase.docente_id == Usuario.id).filter(Matricula.estudiante_id == usuario["id"]).order_by(Matricula.id.desc()).all()
        return [
            {
                "id": m.id,
                "estado": m.estado,
                "fecha_matricula": m.fecha_matricula,
                "codigo_constancia": m.codigo_constancia,
                "clase": {
                    "id": cl.id,
                    "modalidad": cl.modalidad,
                    "fecha_inicio": cl.fecha_inicio,
                    "fecha_fin": cl.fecha_fin,
                    "precio": float(cl.precio),
                    "enlace_virtual": cl.enlace_virtual,
                    "curso": {"id": c.id, "nombre": c.nombre, "imagen_url": c.imagen_url},
                    "docente": {"id": d.id, "nombres": d.nombres, "apellidos": d.apellidos}
                },
                "resena": (
                    {"puntuacion": r.puntuacion, "comentario": r.comentario}
                    if (r := db.query(Resena).filter(Resena.matricula_id == m.id).first()) else None
                )
            }
            for m, cl, c, d in mats
        ]
    finally:
        db.close()

@router.patch("/matriculas/{id_matricula}/cancelar")
def cancelar_matricula(id_matricula: int, usuario: dict = Depends(verificar_rol(["estudiante"])), background_tasks: BackgroundTasks = BackgroundTasks()):
    db = Session(bind=engine)
    try:
        m = db.query(Matricula).filter(Matricula.id == id_matricula, Matricula.estudiante_id == usuario["id"]).first()
        if not m:
            raise HTTPException(status_code=404, detail="Matrícula no encontrada")
        if m.estado not in ["activa", "pendiente_pago"]:
            raise HTTPException(status_code=400, detail="La matrícula no se puede cancelar")
        m.estado = "cancelada"
        db.commit()

        from app.correo import enviar_correo
        background_tasks.add_task(
            enviar_correo,
            usuario["correo"],
            "Matrícula Cancelada",
            f"Tu matrícula #{id_matricula} ha sido cancelada."
        )
        return {"mensaje": "Matrícula cancelada correctamente", "estado": m.estado}
    finally:
        db.close()

@router.get("/matriculas/{id_matricula}/constancia")
def obtener_constancia(id_matricula: int, usuario: dict = Depends(get_usuario_actual)):
    db = Session(bind=engine)
    try:
        m = db.query(Matricula).filter(Matricula.id == id_matricula).first()
        if not m:
            raise HTTPException(status_code=404, detail="Matrícula no encontrada")
        es_dueño = m.estudiante_id == usuario["id"]
        if not es_dueño and usuario["rol"] != "administrador":
            raise HTTPException(status_code=403, detail="No tienes acceso a esta constancia")
        if m.estado != "completada":
            raise HTTPException(status_code=400, detail="La constancia se emite al completar el curso")

        if not m.codigo_constancia:
            m.codigo_constancia = f"CAP-{secrets.token_hex(4).upper()}-{secrets.token_hex(4).upper()}"
            m.constancia_emitida_en = datetime.utcnow()
            db.commit()
            crear_notificacion(
                db, m.estudiante_id,
                "Tu constancia está disponible",
                f"Se emitió tu constancia con código {m.codigo_constancia}. Puedes verla y descargarla desde Mis Matrículas.",
                "constancia"
            )

        clase = db.query(Clase).filter(Clase.id == m.clase_id).first()
        curso = db.query(Curso).filter(Curso.id == clase.curso_id).first() if clase else None
        estudiante = db.query(Usuario).filter(Usuario.id == m.estudiante_id).first()
        docente = db.query(Usuario).filter(Usuario.id == clase.docente_id).first() if clase else None
        return {
            "codigo": m.codigo_constancia,
            "emitida_en": m.constancia_emitida_en,
            "estudiante": f"{estudiante.nombres} {estudiante.apellidos}",
            "correo": estudiante.correo,
            "curso": curso.nombre if curso else "",
            "docente": f"{docente.nombres} {docente.apellidos}" if docente else "",
            "modalidad": clase.modalidad if clase else "",
            "fecha_inicio": clase.fecha_inicio if clase else None,
            "fecha_fin": clase.fecha_fin if clase else None
        }
    finally:
        db.close()

@router.get("/constancias/verificar/{codigo}")
def verificar_constancia(codigo: str):
    db = Session(bind=engine)
    try:
        m = db.query(Matricula).filter(Matricula.codigo_constancia == codigo.strip().upper()).first()
        if not m:
            return {"valido": False, "mensaje": "No existe ninguna constancia con este código"}
        clase = db.query(Clase).filter(Clase.id == m.clase_id).first()
        curso = db.query(Curso).filter(Curso.id == clase.curso_id).first() if clase else None
        estudiante = db.query(Usuario).filter(Usuario.id == m.estudiante_id).first()
        docente = db.query(Usuario).filter(Usuario.id == clase.docente_id).first() if clase else None
        return {
            "valido": True,
            "codigo": m.codigo_constancia,
            "estudiante": f"{estudiante.nombres} {estudiante.apellidos}",
            "curso": curso.nombre if curso else "",
            "docente": f"{docente.nombres} {docente.apellidos}" if docente else "",
            "modalidad": clase.modalidad if clase else "",
            "fecha_inicio": clase.fecha_inicio if clase else None,
            "fecha_fin": clase.fecha_fin if clase else None,
            "emitida_en": m.constancia_emitida_en
        }
    finally:
        db.close()
