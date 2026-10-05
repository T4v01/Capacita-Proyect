from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Notificacion
from app.deps import get_usuario_actual

router = APIRouter()

@router.get("/notificaciones")
def listar_notificaciones(usuario: dict = Depends(get_usuario_actual)):
    db = Session(bind=engine)
    try:
        nots = db.query(Notificacion).filter(Notificacion.usuario_id == usuario["id"]).order_by(Notificacion.creado_en.desc()).limit(50).all()
        no_leidas = db.query(Notificacion).filter(Notificacion.usuario_id == usuario["id"], Notificacion.leido == False).count()
        return {
            "no_leidas": no_leidas,
            "notificaciones": [
                {
                    "id": n.id,
                    "titulo": n.titulo,
                    "mensaje": n.mensaje,
                    "tipo": n.tipo,
                    "leido": n.leido,
                    "creado_en": n.creado_en
                }
                for n in nots
            ]
        }
    finally:
        db.close()

@router.patch("/notificaciones/{id_notificacion}/leer")
def marcar_notificacion_leida(id_notificacion: int, usuario: dict = Depends(get_usuario_actual)):
    db = Session(bind=engine)
    try:
        n = db.query(Notificacion).filter(Notificacion.id == id_notificacion, Notificacion.usuario_id == usuario["id"]).first()
        if not n:
            raise HTTPException(status_code=404, detail="Notificación no encontrada")
        n.leido = True
        db.commit()
        return {"mensaje": "Notificación marcada como leída"}
    finally:
        db.close()

@router.patch("/notificaciones/leer-todas")
def marcar_todas_leidas(usuario: dict = Depends(get_usuario_actual)):
    db = Session(bind=engine)
    try:
        db.query(Notificacion).filter(Notificacion.usuario_id == usuario["id"], Notificacion.leido == False).update({"leido": True})
        db.commit()
        return {"mensaje": "Todas las notificaciones fueron marcadas como leídas"}
    finally:
        db.close()
