
import os
from datetime import datetime, timedelta, timezone

import jwt
from dotenv import load_dotenv
from pwdlib import PasswordHash

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30")
)

if not SECRET_KEY:
    raise RuntimeError("Falta configurar SECRET_KEY en el archivo .env")

password_hash = PasswordHash.recommended()


def crear_hash_password(password: str) -> str:
    return password_hash.hash(password)


def verificar_password(
    password: str,
    password_guardada: str
) -> bool:
    return password_hash.verify(password, password_guardada)


def crear_access_token(datos: dict) -> str:
    contenido = datos.copy()

    expiracion = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    contenido["exp"] = expiracion

    return jwt.encode(
        contenido,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


def decodificar_access_token(token: str) -> dict:
    return jwt.decode(
        token,
        SECRET_KEY,
        algorithms=[ALGORITHM]
    )
