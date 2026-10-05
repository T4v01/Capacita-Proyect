import os
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.models import Rol
from app.deps import crear_notificacion

app = FastAPI(
    title="Sistema de Matrículas",
    description="API para gestionar cursos, clases, matrículas, pagos y reseñas",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        os.getenv("FRONTEND_URL", "http://localhost:5173"),
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.on_event("startup")
def crear_tablas():
    Base.metadata.create_all(bind=engine)
    db = Session(bind=engine)
    try:
        roles_iniciales = ["estudiante", "docente", "administrador"]
        for nombre_rol in roles_iniciales:
            if not db.query(Rol).filter(Rol.nombre == nombre_rol).first():
                db.add(Rol(nombre=nombre_rol))
        db.commit()

        # cuentas de demostracion documentadas en el README (solo si no existen)
        from app.models import Usuario
        from app.security import crear_hash_password
        demo = [
            ("Admin", "Demo", "admin@demo.matriculas", 3),
            ("Docente", "Demo", "docente@demo.matriculas", 2),
            ("Estudiante", "Demo", "estudiante@demo.matriculas", 1),
        ]
        for nombres, apellidos, correo, rol_id in demo:
            if not db.query(Usuario).filter(Usuario.correo == correo).first():
                db.add(Usuario(
                    nombres=nombres, apellidos=apellidos, correo=correo,
                    password_hash=crear_hash_password("Demo12345!"),
                    rol_id=rol_id, validado=True, activo=True
                ))
        db.commit()
    finally:
        db.close()

@app.get("/")
def inicio():
    return {"mensaje": "Sistema de Matrículas - Versión Final", "estado": "Backend funcionando"}

@app.get("/health")
def verificar_estado():
    return {"estado": "activo"}

@app.get("/health/database")
def verificar_base_datos():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {"estado": "conectado", "base_datos": "PostgreSQL"}
    except Exception as error:
        raise HTTPException(status_code=503, detail="No se pudo conectar con la base de datos")

# Include routers preserving exact order of endpoints and route pattern priorities
from app.routers import (
    usuarios,
    cursos,
    categorias,
    clases,
    matriculas,
    pagos,
    resenas,
    docente,
    admin,
    notificaciones
)

app.include_router(usuarios.router)
app.include_router(cursos.router)
app.include_router(categorias.router)
app.include_router(clases.router)
app.include_router(matriculas.router)
app.include_router(pagos.router)
app.include_router(resenas.router)
app.include_router(docente.router)
app.include_router(admin.router)
app.include_router(notificaciones.router)
