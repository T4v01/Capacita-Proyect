from datetime import datetime
from decimal import Decimal
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import engine
from app.models import Clase, Curso, Usuario, Categoria, Matricula, Resena, Mensaje
from app.deps import get_usuario_actual, verificar_rol, db_has_curso, crear_notificacion

router = APIRouter()

class EstadoClaseBody(BaseModel):
    activo: bool

@router.get("/clases")
def listar_clases(usuario: dict = Depends(get_usuario_actual)):
    db = Session(bind=engine)
    try:
        query = db.query(Clase).filter(Clase.activo == True)
        if usuario["rol"] != "administrador":
            query = query.filter(Clase.estado == "publicada")
        clases = query.order_by(Clase.id).all()
        resultado = []
        for clase in clases:
            resenas = db.query(Resena).join(Matricula, Resena.matricula_id == Matricula.id).filter(Matricula.clase_id == clase.id).all()
            total_resenas = len(resenas)
            promedio = sum(r.puntuacion for r in resenas) / total_resenas if total_resenas > 0 else 0.0

            curso = db.query(Curso).filter(Curso.id == clase.curso_id).first()
            docente = db.query(Usuario).filter(Usuario.id == clase.docente_id).first()
            categoria = db.query(Categoria).filter(Categoria.id == curso.categoria_id).first() if curso and curso.categoria_id else None
            matriculas_ocupadas = db.query(Matricula).filter(
                Matricula.clase_id == clase.id,
                Matricula.estado.in_(["activa", "pendiente_pago"])
            ).count()

            resultado.append({
                "id": clase.id,
                "curso_id": clase.curso_id,
                "docente_id": clase.docente_id,
                "curso": {
                    "id": curso.id,
                    "nombre": curso.nombre if curso else "",
                    "descripcion": curso.descripcion if curso else "",
                    "imagen_url": curso.imagen_url,
                    "categoria": {"id": categoria.id, "nombre": categoria.nombre} if categoria else None
                },
                "docente": {
                    "id": docente.id,
                    "nombres": docente.nombres if docente else "",
                    "apellidos": docente.apellidos if docente else ""
                },
                "modalidad": clase.modalidad,
                "fecha_inicio": clase.fecha_inicio,
                "fecha_fin": clase.fecha_fin,
                "cupo_maximo": clase.cupo_maximo,
                "cupos_disponibles": max(0, clase.cupo_maximo - matriculas_ocupadas),
                "precio": float(clase.precio),
                "enlace_virtual": clase.enlace_virtual,
                "lugar": clase.lugar,
                "lat": clase.lat,
                "lng": clase.lng,
                "estado": clase.estado,
                "activo": clase.activo,
                "promedio_resenas": round(promedio, 2),
                "total_resenas": total_resenas
            })
        return resultado
    finally:
        db.close()

@router.post("/clases")
def crear_clase(
    curso_id: int,
    docente_id: int,
    modalidad: str,
    fecha_inicio: datetime,
    fecha_fin: datetime,
    cupo_maximo: int,
    precio: Decimal = Decimal("0"),
    enlace_virtual: str = "",
    lugar: str = "",
    lat: float = None,
    lng: float = None,
    usuario: dict = Depends(verificar_rol(["administrador", "docente"]))
):
    if usuario["rol"] == "docente" and docente_id != usuario["id"]:
        raise HTTPException(status_code=403, detail="Los docentes solo pueden crear clases para ellos mismos")
    if cupo_maximo <= 0:
        raise HTTPException(status_code=400, detail="El cupo máximo debe ser mayor que cero")
    if precio < 0:
        raise HTTPException(status_code=400, detail="El precio no puede ser negativo")
    if fecha_fin <= fecha_inicio:
        raise HTTPException(status_code=400, detail="La fecha de fin debe ser posterior a la de inicio")
    if modalidad not in ["presencial", "virtual", "hibrida"]:
        raise HTTPException(status_code=400, detail="Modalidad no válida (presencial, virtual o hibrida)")
    if not db_has_curso(curso_id):
        raise HTTPException(status_code=404, detail="Curso no encontrado")

    db = Session(bind=engine)
    try:
        nueva = Clase(
            curso_id=curso_id,
            docente_id=docente_id,
            modalidad=modalidad,
            fecha_inicio=fecha_inicio,
            fecha_fin=fecha_fin,
            cupo_maximo=cupo_maximo,
            precio=precio,
            enlace_virtual=enlace_virtual or None,
            lugar=lugar or None,
            lat=lat,
            lng=lng,
            estado="publicada" if usuario["rol"] == "administrador" else "pendiente_aprobacion",
            activo=True
        )
        db.add(nueva)
        db.commit()
        db.refresh(nueva)

        if usuario["rol"] == "docente":
            curso_nuevo = db.query(Curso).filter(Curso.id == curso_id).first()
            nombre_curso = curso_nuevo.nombre if curso_nuevo else f"#{curso_id}"
            admins = db.query(Usuario).filter(Usuario.rol_id == 3, Usuario.activo == True).all() # wait, rol_id 3 or admin? Wait, admin is rol_id 1 or name="administrador"? Let's check main.py: rol_id == 3 was admin in main.py? Wait, in main.py line 625: Usuario.rol_id == 3. We keep exact main.py code.
            for a in admins:
                crear_notificacion(
                    db, a.id,
                    "Nueva clase por aprobar",
                    f"El docente {usuario['nombres']} {usuario['apellidos']} propuso una clase de \"{nombre_curso}\" para su aprobación.",
                    "clase"
                )
        return {"mensaje": "Clase creada correctamente", "id": nueva.id, "estado": nueva.estado}
    finally:
        db.close()

@router.get("/clases/{id_clase}")
def obtener_clase_detalle(id_clase: int, usuario: dict = Depends(get_usuario_actual)):
    db = Session(bind=engine)
    try:
        clase = db.query(Clase).filter(Clase.id == id_clase).first()
        if not clase:
            raise HTTPException(status_code=404, detail="Clase no encontrada")
        es_docente_de_la_clase = clase.docente_id == usuario["id"]
        if usuario["rol"] == "estudiante" and clase.estado != "publicada" and not es_docente_de_la_clase:
            raise HTTPException(status_code=404, detail="Clase no encontrada")

        curso = db.query(Curso).filter(Curso.id == clase.curso_id).first()
        docente = db.query(Usuario).filter(Usuario.id == clase.docente_id).first()
        matriculas_ocupadas_det = db.query(Matricula).filter(Matricula.clase_id == clase.id, Matricula.estado.in_(["activa", "pendiente_pago"])).count()
        resenas = db.query(Resena).join(Matricula, Resena.matricula_id == Matricula.id).filter(Matricula.clase_id == clase.id).all()
        total_resenas = len(resenas)
        promedio = sum(r.puntuacion for r in resenas) / total_resenas if total_resenas > 0 else 0.0
        categoria = db.query(Categoria).filter(Categoria.id == curso.categoria_id).first() if curso and curso.categoria_id else None

        return {
            "id": clase.id,
            "modalidad": clase.modalidad,
            "fecha_inicio": clase.fecha_inicio,
            "fecha_fin": clase.fecha_fin,
            "cupo_maximo": clase.cupo_maximo,
            "cupos_disponibles": max(0, clase.cupo_maximo - matriculas_ocupadas_det),
            "precio": float(clase.precio),
            "enlace_virtual": clase.enlace_virtual,
            "lugar": clase.lugar,
            "lat": clase.lat,
            "lng": clase.lng,
            "activo": clase.activo,
            "promedio_resenas": round(promedio, 2),
            "total_resenas": total_resenas,
            "curso": {
                "id": curso.id,
                "nombre": curso.nombre,
                "descripcion": curso.descripcion,
                "imagen_url": curso.imagen_url,
                "modalidad": curso.modalidad,
                "categoria": {"id": categoria.id, "nombre": categoria.nombre} if categoria else None
            },
            "docente": {
                "id": docente.id,
                "nombres": docente.nombres,
                "apellidos": docente.apellidos,
                "foto": docente.foto
            }
        }
    finally:
        db.close()

@router.get("/clases/{id_clase}/resenas")
def listar_resenas_clase(id_clase: int):
    db = Session(bind=engine)
    try:
        resenas = db.query(Resena, Matricula, Usuario).join(Matricula, Resena.matricula_id == Matricula.id).join(Usuario, Matricula.estudiante_id == Usuario.id).filter(Matricula.clase_id == id_clase).all()
        
        resultado = []
        for r, m, u in resenas:
            nombres = u.nombres.split()
            primer_nombre = nombres[0] if nombres else "Usuario"
            inicial_apellido = u.apellidos[0].upper() + "." if u.apellidos else ""
            nombre_abreviado = f"{primer_nombre} {inicial_apellido}"

            resultado.append({
                "resena_id": r.id,
                "estudiante": nombre_abreviado,
                "puntuacion": r.puntuacion,
                "comentario": r.comentario,
                "creado_en": r.creado_en
            })
        return resultado
    finally:
        db.close()

@router.patch("/clases/{id_clase}/estado")
def cambiar_estado_clase(id_clase: int, activo: bool = None, datos: EstadoClaseBody = None, usuario: dict = Depends(verificar_rol(["administrador", "docente"]))):
    valor = activo if activo is not None else (datos.activo if datos else None)
    if valor is None:
        raise HTTPException(status_code=422, detail="Falta el estado (activo)")
    db = Session(bind=engine)
    try:
        clase = db.query(Clase).filter(Clase.id == id_clase).first()
        if not clase:
            raise HTTPException(status_code=404, detail="Clase no encontrada")
        if usuario["rol"] == "docente" and clase.docente_id != usuario["id"]:
            raise HTTPException(status_code=403, detail="Solo puedes modificar tus propias clases")
        if valor and clase.estado == "rechazada":
            raise HTTPException(status_code=403, detail="Esta clase fue rechazada; solo el administrador puede publicarla")
        if valor and clase.estado == "pendiente_aprobacion" and usuario["rol"] == "docente":
            raise HTTPException(status_code=403, detail="Esta clase está pendiente de aprobación del administrador")
        clase.activo = valor
        db.commit()
        return {"mensaje": "Estado de la clase actualizado", "id": clase.id, "activo": clase.activo}
    finally:
        db.close()

@router.patch("/clases/{id_clase}/aprobacion")
def aprobar_clase(
    id_clase: int,
    aprobar: bool = None,
    datos: dict = None,
    motivo: str = "",
    usuario: dict = Depends(verificar_rol(["administrador"]))
):
    # Support both query param or json body for AprobacionBody
    valor = aprobar if aprobar is not None else (datos.get("aprobar") if datos and isinstance(datos, dict) else None)
    motivo_final = motivo or (datos.get("motivo", "") if datos and isinstance(datos, dict) else "")
    if valor is None:
        raise HTTPException(status_code=422, detail="Falta la decision (aprobar)")
    db = Session(bind=engine)
    try:
        clase = db.query(Clase).filter(Clase.id == id_clase).first()
        if not clase:
            raise HTTPException(status_code=404, detail="Clase no encontrada")
        curso = db.query(Curso).filter(Curso.id == clase.curso_id).first()
        nombre_curso = curso.nombre if curso else f"#{clase.curso_id}"

        if valor:
            clase.estado = "publicada"
            clase.activo = True
            db.commit()
            crear_notificacion(
                db, clase.docente_id,
                "Tu clase fue aprobada",
                f"La clase de \"{nombre_curso}\" ({clase.fecha_inicio:%d %b %Y}) fue aprobada y ya está publicada en el catálogo.",
                "clase"
            )
            return {"mensaje": "Clase aprobada y publicada", "id": clase.id, "estado": clase.estado}

        clase.estado = "rechazada"
        clase.activo = False
        db.commit()
        crear_notificacion(
            db, clase.docente_id,
            "Tu clase fue rechazada",
            f"La clase de \"{nombre_curso}\" fue rechazada por el administrador.{(' Motivo: ' + motivo_final) if motivo_final else ''}",
            "clase"
        )
        return {"mensaje": "Clase rechazada", "id": clase.id, "estado": clase.estado}
    finally:
        db.close()

class MensajeBody(BaseModel):
    contenido: str

@router.get("/clases/{id_clase}/mensajes")
def listar_mensajes(id_clase: int, usuario: dict = Depends(get_usuario_actual)):
    db = Session(bind=engine)
    try:
        clase = db.query(Clase).filter(Clase.id == id_clase).first()
        if not clase:
            raise HTTPException(status_code=404, detail="Clase no encontrada")
        inscrito = db.query(Matricula).filter(
            Matricula.clase_id == id_clase,
            Matricula.estudiante_id == usuario["id"],
            Matricula.estado.in_(["activa", "pendiente_pago", "completada"])
        ).first()
        es_docente = clase.docente_id == usuario["id"]
        if not (inscrito or es_docente or usuario["rol"] == "administrador"):
            raise HTTPException(status_code=403, detail="Solo los participantes y el docente pueden ver los mensajes")
        filas = db.query(Mensaje, Usuario).join(Usuario, Mensaje.usuario_id == Usuario.id).filter(Mensaje.clase_id == id_clase).order_by(Mensaje.creado_en).all()
        return [
            {
                "id": msg.id,
                "contenido": msg.contenido,
                "creado_en": msg.creado_en,
                "autor": f"{u.nombres} {u.apellidos}",
                "es_docente": clase.docente_id == u.id
            }
            for msg, u in filas
        ]
    finally:
        db.close()

@router.post("/clases/{id_clase}/mensajes")
def enviar_mensaje(id_clase: int, contenido: str = None, datos: MensajeBody = None, usuario: dict = Depends(get_usuario_actual)):
    texto = contenido if contenido else (datos.contenido if datos else None)
    if not texto or not texto.strip():
        raise HTTPException(status_code=422, detail="El mensaje no puede estar vacío")
    db = Session(bind=engine)
    try:
        clase = db.query(Clase).filter(Clase.id == id_clase).first()
        if not clase:
            raise HTTPException(status_code=404, detail="Clase no encontrada")
        curso = db.query(Curso).filter(Curso.id == clase.curso_id).first()
        nombre_curso = curso.nombre if curso else f"#{clase.curso_id}"
        es_docente = clase.docente_id == usuario["id"]
        inscrito = db.query(Matricula).filter(
            Matricula.clase_id == id_clase,
            Matricula.estudiante_id == usuario["id"],
            Matricula.estado.in_(["activa", "pendiente_pago", "completada"])
        ).first()
        if not (es_docente or inscrito or usuario["rol"] == "administrador"):
            raise HTTPException(status_code=403, detail="Solo los participantes y el docente pueden escribir en esta clase")

        nuevo = Mensaje(clase_id=id_clase, usuario_id=usuario["id"], contenido=texto.strip())
        db.add(nuevo)
        db.commit()
        db.refresh(nuevo)

        if es_docente:
            inscritos = db.query(Matricula).filter(Matricula.clase_id == id_clase, Matricula.estado == "activa").all()
            for mat in inscritos:
                crear_notificacion(
                    db, mat.estudiante_id,
                    "Nuevo mensaje del docente",
                    f"{usuario['nombres']} escribió en \"{nombre_curso}\": {texto.strip()[:80]}",
                    "mensaje"
                )
        else:
            crear_notificacion(
                db, clase.docente_id,
                "Nuevo mensaje de un estudiante",
                f"{usuario['nombres']} {usuario['apellidos']} escribió en \"{nombre_curso}\": {texto.strip()[:80]}",
                "mensaje"
            )

        return {"mensaje": "Mensaje enviado", "id": nuevo.id}
    finally:
        db.close()
