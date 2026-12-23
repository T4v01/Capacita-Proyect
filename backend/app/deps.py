from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jwt import InvalidTokenError
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Usuario, Notificacion

security = HTTPBearer()

def crear_notificacion(db: Session, usuario_id: int, titulo: str, mensaje: str, tipo: str = "general"):
    """Notificacion in-app; falla silenciosamente para no romper el flujo principal."""
    try:
        db.add(Notificacion(usuario_id=usuario_id, titulo=titulo, mensaje=mensaje, tipo=tipo))
        db.commit()
    except Exception:
        db.rollback()

def db_has_curso(curso_id: int) -> bool:
    db = Session(bind=engine)
    try:
        from app.models import Curso
        return db.query(Curso).filter(Curso.id == curso_id).first() is not None
    finally:
        db.close()

def get_usuario_actual(
    credenciales: HTTPAuthorizationCredentials = Depends(security)
):
    try:
        from app.security import decodificar_access_token
        datos = decodificar_access_token(credenciales.credentials)
        usuario_id = int(datos["sub"])
    except (InvalidTokenError, ValueError, KeyError):
        raise HTTPException(status_code=401, detail="Token inválido o expirado")

    db = Session(bind=engine)
    try:
        usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()
        if not usuario:
            raise HTTPException(status_code=401, detail="Usuario no encontrado")
        if not usuario.activo:
            raise HTTPException(status_code=403, detail="La cuenta está desactivada")

        return {
            "id": usuario.id,
            "nombres": usuario.nombres,
            "apellidos": usuario.apellidos,
            "correo": usuario.correo,
            "rol": usuario.rol.nombre,
            "validado": usuario.validado,
            "foto": usuario.foto
        }
    finally:
        db.close()

def verificar_rol(roles_permitidos: list[str]):
    def dependencia(usuario: dict = Depends(get_usuario_actual)):
        if usuario["rol"] not in roles_permitidos:
            raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
        if usuario["rol"] == "docente" and not usuario["validado"]:
            raise HTTPException(status_code=403, detail="Tu cuenta aún no fue validada por un administrador")
        return usuario
    return dependencia
