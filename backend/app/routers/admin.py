from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import engine
from app.models import Matricula, Usuario, Clase, Curso, Pago
from app.deps import verificar_rol, crear_notificacion

router = APIRouter()

class EstadoMatriculaBody(BaseModel):
    estado: str

@router.get("/admin/matriculas")
def listar_matriculas_admin(usuario: dict = Depends(verificar_rol(["administrador"]))):
    db = Session(bind=engine)
    try:
        filas = (
            db.query(Matricula, Usuario, Clase, Curso)
            .join(Usuario, Matricula.estudiante_id == Usuario.id)
            .join(Clase, Matricula.clase_id == Clase.id)
            .join(Curso, Clase.curso_id == Curso.id)
            .order_by(Matricula.id.desc())
            .all()
        )
        return [
            {
                "id": m.id,
                "estado": m.estado,
                "fecha_matricula": m.fecha_matricula,
                "estudiante": {"id": u.id, "nombres": u.nombres, "apellidos": u.apellidos, "correo": u.correo},
                "clase": {
                    "id": cl.id,
                    "modalidad": cl.modalidad,
                    "fecha_inicio": cl.fecha_inicio,
                    "curso": {"id": c.id, "nombre": c.nombre}
                }
            }
            for m, u, cl, c in filas
        ]
    finally:
        db.close()

@router.patch("/admin/matriculas/{id_matricula}/estado")
def cambiar_estado_matricula(id_matricula: int, estado: str = None, datos: EstadoMatriculaBody = None, usuario: dict = Depends(verificar_rol(["administrador"]))):
    valor = estado if estado is not None else (datos.estado if datos else None)
    if valor not in ["activa", "completada", "cancelada", "pendiente_pago"]:
        raise HTTPException(status_code=400, detail="Estado no válido")
    db = Session(bind=engine)
    try:
        m = db.query(Matricula).filter(Matricula.id == id_matricula).first()
        if not m:
            raise HTTPException(status_code=404, detail="Matrícula no encontrada")
        if m.estado == "completada":
            raise HTTPException(status_code=400, detail="No se puede modificar una matrícula completada: su constancia ya fue emitida")
        m.estado = valor
        db.commit()

        if valor == "completada" and not m.codigo_constancia:
            import secrets
            m.codigo_constancia = f"CAP-{secrets.token_hex(4).upper()}-{secrets.token_hex(4).upper()}"
            m.constancia_emitida_en = datetime.utcnow()
            db.commit()
            clase = db.query(Clase).filter(Clase.id == m.clase_id).first()
            curso = db.query(Curso).filter(Curso.id == clase.curso_id).first() if clase else None
            crear_notificacion(
                db, m.estudiante_id,
                "Tu constancia está disponible",
                f"Completaste \"{curso.nombre if curso else 'tu curso'}\". Tu constancia con código {m.codigo_constancia} ya está disponible en Mis Matrículas.",
                "constancia"
            )
        elif valor == "cancelada":
            crear_notificacion(
                db, m.estudiante_id,
                "Matrícula cancelada",
                "El administrador canceló tu matrícula. Si crees que es un error, comunícate con la administración.",
                "matricula"
            )

        return {"mensaje": "Estado de matrícula actualizado", "id": m.id, "estado": m.estado}
    finally:
        db.close()

@router.get("/admin/estadisticas")
def obtener_estadisticas(usuario: dict = Depends(verificar_rol(["administrador"]))):
    db = Session(bind=engine)
    try:
        return {
            "usuarios": {"total": db.query(Usuario).count(), "activos": db.query(Usuario).filter(Usuario.activo == True).count()},
            "cursos": {"total": db.query(Curso).count(), "activos": db.query(Curso).filter(Curso.activo == True).count()},
            "clases": {"total": db.query(Clase).count(), "activas": db.query(Clase).filter(Clase.activo == True).count()},
            "matriculas": {
                "total": db.query(Matricula).count(),
                "activas": db.query(Matricula).filter(Matricula.estado == "activa").count(),
                "pendientes_pago": db.query(Matricula).filter(Matricula.estado == "pendiente_pago").count(),
                "completadas": db.query(Matricula).filter(Matricula.estado == "completada").count(),
                "canceladas": db.query(Matricula).filter(Matricula.estado == "cancelada").count()
            },
            "clases_por_aprobar": db.query(Clase).filter(Clase.estado == "pendiente_aprobacion").count(),
            "ingresos": float(sum(p.monto for p in db.query(Pago).filter(Pago.estado == "completado").all() or []))
        }
    finally:
        db.close()
