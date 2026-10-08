import os
from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Usuario, Rol
from app.schemas.usuario import UsuarioRegistro, UsuarioLogin
from app.security import (
    crear_hash_password,
    verificar_password,
    crear_access_token
)
from app.correo import enviar_correo
from app.deps import get_usuario_actual, verificar_rol
from pydantic import BaseModel

router = APIRouter()

class PerfilBody(BaseModel):
    nombres: str
    apellidos: str
    password_actual: str = None
    password_nueva: str = None

class EstadoUsuarioBody(BaseModel):
    activo: bool

class RolBody(BaseModel):
    rol_id: int

@router.post("/usuarios/registro")
def registrar_usuario(usuario: UsuarioRegistro, background_tasks: BackgroundTasks):
    db = Session(bind=engine)
    try:
        if db.query(Usuario).filter(Usuario.correo == usuario.correo).first():
            raise HTTPException(status_code=400, detail="El correo ya está registrado")
        rol = db.query(Rol).filter(Rol.id == usuario.rol_id).first()
        if not rol:
            raise HTTPException(status_code=400, detail="El rol no existe")
        # Nadie puede autoasignarse el rol de administrador al registrarse
        if usuario.rol_id != 1 and usuario.rol_id != 2:
            raise HTTPException(status_code=400, detail="Registro permitido solo como estudiante o docente")

        nuevo = Usuario(
            nombres=usuario.nombres,
            apellidos=usuario.apellidos,
            correo=usuario.correo,
            password_hash=crear_hash_password(usuario.password),
            rol_id=usuario.rol_id,
            validado=True if rol.nombre != "docente" else False
        )
        db.add(nuevo)
        db.commit()
        db.refresh(nuevo)

        background_tasks.add_task(
            enviar_correo,
            nuevo.correo,
            "Bienvenido al Sistema de Matrículas",
            f"Hola {nuevo.nombres}, tu cuenta ha sido registrada con éxito."
        )

        return {
            "mensaje": "Usuario registrado correctamente",
            "usuario_id": nuevo.id,
            "correo": nuevo.correo,
            "rol": rol.nombre
        }
    finally:
        db.close()

@router.post("/usuarios/login")
def iniciar_sesion(datos: UsuarioLogin):
    db = Session(bind=engine)
    try:
        usuario = db.query(Usuario).filter(Usuario.correo == datos.correo).first()
        if not usuario or not verificar_password(datos.password, usuario.password_hash):
            raise HTTPException(status_code=401, detail="Correo o contraseña incorrectos")
        if not usuario.activo:
            raise HTTPException(status_code=403, detail="La cuenta está desactivada")

        token = crear_access_token({"sub": str(usuario.id)})
        return {
            "mensaje": "Inicio de sesión exitoso",
            "access_token": token,
            "token_type": "bearer",
            "usuario_id": usuario.id,
            "nombres": usuario.nombres,
            "apellidos": usuario.apellidos,
            "correo": usuario.correo,
            "rol": usuario.rol.nombre,
            "validado": usuario.validado,
            "foto": usuario.foto
        }
    finally:
        db.close()

@router.get("/usuarios/me")
def obtener_usuario_actual_endpoint(usuario: dict = Depends(get_usuario_actual)):
    return usuario

@router.post("/usuarios/yo/foto")
async def subir_foto_perfil(file: UploadFile = File(...), usuario: dict = Depends(get_usuario_actual)):
    if file.content_type not in ["image/jpeg", "image/png"]:
        raise HTTPException(status_code=400, detail="Formato de imagen no válido (solo JPEG o PNG)")
    contenido = await file.read()
    if len(contenido) > 2 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="La imagen excede el límite de 2MB")

    ext = ".jpg" if "jpeg" in file.content_type else ".png"
    nombre_archivo = f"user_{usuario['id']}_{int(datetime.utcnow().timestamp())}{ext}"
    ruta_destino = os.path.join("uploads", nombre_archivo)
    with open(ruta_destino, "wb") as f:
        f.write(contenido)

    db = Session(bind=engine)
    try:
        u = db.query(Usuario).filter(Usuario.id == usuario["id"]).first()
        if u.foto and os.path.exists(os.path.join("uploads", os.path.basename(u.foto))):
            try:
                os.remove(os.path.join("uploads", os.path.basename(u.foto)))
            except:
                pass
        u.foto = f"/uploads/{nombre_archivo}"
        db.commit()
        return {"mensaje": "Foto de perfil actualizada", "foto": u.foto}
    finally:
        db.close()

@router.delete("/usuarios/yo/foto")
def eliminar_foto_perfil(usuario: dict = Depends(get_usuario_actual)):
    db = Session(bind=engine)
    try:
        u = db.query(Usuario).filter(Usuario.id == usuario["id"]).first()
        if u.foto:
            ruta = os.path.join("uploads", os.path.basename(u.foto))
            if os.path.exists(ruta):
                try:
                    os.remove(ruta)
                except:
                    pass
            u.foto = None
            db.commit()
        return {"mensaje": "Foto eliminada correctamente"}
    finally:
        db.close()

@router.get("/usuarios")
def listar_usuarios(usuario: dict = Depends(verificar_rol(["administrador"]))):
    db = Session(bind=engine)
    try:
        usuarios = db.query(Usuario).order_by(Usuario.id).all()
        return [
            {
                "id": u.id,
                "nombres": u.nombres,
                "apellidos": u.apellidos,
                "correo": u.correo,
                "rol": u.rol.nombre,
                "activo": u.activo,
                "validado": u.validado,
                "foto": u.foto
            }
            for u in usuarios
        ]
    finally:
        db.close()

@router.patch("/usuarios/{id_usuario}/validar")
def validar_docente(id_usuario: int, usuario: dict = Depends(verificar_rol(["administrador"]))):
    db = Session(bind=engine)
    try:
        u = db.query(Usuario).filter(Usuario.id == id_usuario).first()
        if not u:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")
        u.validado = True
        db.commit()
        from app.deps import crear_notificacion
        crear_notificacion(
            db, u.id,
            "Tu cuenta fue validada",
            "El administrador aprobó tu cuenta de docente. Ya puedes proponer clases para el catálogo.",
            "general"
        )
        return {"mensaje": "Docente validado correctamente", "id": u.id, "validado": u.validado}
    finally:
        db.close()

@router.patch("/usuarios/{id_usuario}/estado")
def cambiar_estado_usuario(id_usuario: int, activo: bool = None, datos: EstadoUsuarioBody = None, usuario: dict = Depends(verificar_rol(["administrador"]))):
    valor = activo if activo is not None else (datos.activo if datos else None)
    if valor is None:
        raise HTTPException(status_code=422, detail="Falta el estado (activo)")
    db = Session(bind=engine)
    try:
        u = db.query(Usuario).filter(Usuario.id == id_usuario).first()
        if not u:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")
        u.activo = valor
        db.commit()
        return {"mensaje": "Estado de usuario actualizado", "id": u.id, "activo": u.activo}
    finally:
        db.close()

@router.put("/usuarios/yo")
def actualizar_perfil(datos: PerfilBody, usuario: dict = Depends(get_usuario_actual)):
    db = Session(bind=engine)
    try:
        u = db.query(Usuario).filter(Usuario.id == usuario["id"]).first()
        if not u:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")
        if not datos.nombres.strip() or not datos.apellidos.strip():
            raise HTTPException(status_code=400, detail="Nombres y apellidos son obligatorios")
        if datos.password_nueva:
            if not datos.password_actual or not verificar_password(datos.password_actual, u.password_hash):
                raise HTTPException(status_code=400, detail="La contraseña actual no es correcta")
            if len(datos.password_nueva) < 8:
                raise HTTPException(status_code=400, detail="La nueva contraseña debe tener al menos 8 caracteres")
            u.password_hash = crear_hash_password(datos.password_nueva)
        u.nombres = datos.nombres.strip()
        u.apellidos = datos.apellidos.strip()
        db.commit()
        return {
            "mensaje": "Perfil actualizado correctamente",
            "id": u.id,
            "nombres": u.nombres,
            "apellidos": u.apellidos,
            "foto": u.foto
        }
    finally:
        db.close()

@router.patch("/usuarios/{id_usuario}/rol")
def cambiar_rol_usuario(id_usuario: int, rol_id: int = None, datos: RolBody = None, usuario: dict = Depends(verificar_rol(["administrador"]))):
    valor = rol_id if rol_id is not None else (datos.rol_id if datos else None)
    if valor not in [1, 2, 3]:
        raise HTTPException(status_code=400, detail="Rol no válido (1: administrador, 2: docente, 3: estudiante)")
    db = Session(bind=engine)
    try:
        u = db.query(Usuario).filter(Usuario.id == id_usuario).first()
        if not u:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")
        u.rol_id = valor
        db.commit()
        return {"mensaje": "Rol actualizado correctamente", "id": u.id, "rol_id": u.rol_id}
    finally:
        db.close()
