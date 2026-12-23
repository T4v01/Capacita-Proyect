
from pydantic import BaseModel, EmailStr


class UsuarioRegistro(BaseModel):
    nombres: str
    apellidos: str
    correo: EmailStr
    password: str
    rol_id: int


class UsuarioLogin(BaseModel):
    correo: EmailStr
    password: str
