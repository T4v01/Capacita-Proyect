from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime

from app.database import engine
from app.models import Resena, Matricula, Clase, Curso
from app.deps import get_usuario_actual, verificar_rol, crear_notificacion

router = APIRouter()

class ResenaBody(BaseModel):
    puntuacion: int
    comentario: str = ""

@router.post("/matriculas/{id_matricula}/resena")
@router.put("/matriculas/{id_matricula}/resena")
def upsert_resena(id_matricula: int, puntuacion: int = None, comentario: str = "", datos: ResenaBody = None, usuario: dict = Depends(verificar_rol(["estudiante"]))):
    punt = puntuacion if puntuacion is not None else (datos.puntuacion if datos else None)
    coment = comentario or (datos.comentario if datos else "")
    if punt is None:
        raise HTTPException(status_code=422, detail="Falta la puntuación")
    if not (1 <= punt <= 5):
        raise HTTPException(status_code=400, detail="La puntuación debe ser entre 1 y 5")
    db = Session(bind=engine)
    try:
        m = db.query(Matricula).filter(Matricula.id == id_matricula, Matricula.estudiante_id == usuario["id"]).first()
        if not m:
            raise HTTPException(status_code=404, detail="Matrícula no encontrada")
        if m.estado not in ["activa", "completada"]:
            raise HTTPException(status_code=400, detail="Solo se pueden dejar reseñas en matrículas activas o completadas")

        clase = db.query(Clase).filter(Clase.id == m.clase_id).first()
        if datetime.utcnow() < clase.fecha_fin:
            raise HTTPException(status_code=400, detail="No puedes reseñar una clase que aún no ha terminado")

        resena = db.query(Resena).filter(Resena.matricula_id == id_matricula).first()
        if resena:
            resena.puntuacion = punt
            resena.comentario = coment
            mensaje = "Reseña actualizada correctamente"
        else:
            resena = Resena(matricula_id=id_matricula, puntuacion=punt, comentario=coment)
            db.add(resena)
            mensaje = "Reseña creada correctamente"

        db.commit()
        curso = db.query(Curso).filter(Curso.id == clase.curso_id).first()
        crear_notificacion(
            db, clase.docente_id,
            "Nueva valoración recibida",
            f"{usuario['nombres']} {usuario['apellidos']} valoró \"{curso.nombre if curso else 'tu clase'}\" con {punt}/5.",
            "matricula"
        )
        return {"mensaje": mensaje, "puntuacion": punt, "comentario": coment}
    finally:
        db.close()
