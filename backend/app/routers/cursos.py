from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import engine
from app.models import Curso
from app.deps import get_usuario_actual, verificar_rol

router = APIRouter()

class CursoBody(BaseModel):
    nombre: str
    descripcion: str = ""
    modalidad: str = "virtual"
    capacidad: int = 30
    categoria_id: int = None
    imagen_url: str = None

class EstadoCursoBody(BaseModel):
    activo: bool

@router.get("/cursos")
def listar_cursos(usuario: dict = Depends(get_usuario_actual)):
    db = Session(bind=engine)
    try:
        cursos = db.query(Curso).filter(Curso.activo == True).all()
        resultado = []
        from app.models import Categoria
        for c in cursos:
            cat = db.query(Categoria).filter(Categoria.id == c.categoria_id).first() if c.categoria_id else None
            resultado.append({
                "id": c.id,
                "nombre": c.nombre,
                "descripcion": c.descripcion,
                "modalidad": c.modalidad,
                "capacidad": c.capacidad,
                "categoria_id": c.categoria_id,
                "categoria": {"id": cat.id, "nombre": cat.nombre} if cat else None,
                "imagen_url": c.imagen_url,
                "activo": c.activo
            })
        return resultado
    finally:
        db.close()

@router.post("/cursos")
def crear_curso(nombre: str, descripcion: str = "", modalidad: str = "virtual", capacidad: int = 30, categoria_id: int = None, imagen_url: str = "", usuario: dict = Depends(verificar_rol(["administrador"]))):
    if capacidad <= 0:
        raise HTTPException(status_code=400, detail="La capacidad debe ser mayor que cero")
    db = Session(bind=engine)
    try:
        nuevo = Curso(nombre=nombre, descripcion=descripcion, modalidad=modalidad, capacidad=capacidad, categoria_id=categoria_id, imagen_url=imagen_url or None, activo=True)
        db.add(nuevo)
        db.commit()
        db.refresh(nuevo)
        return {"mensaje": "Curso creado correctamente", "id": nuevo.id, "nombre": nuevo.nombre}
    finally:
        db.close()

@router.put("/cursos/{id_curso}")
def editar_curso(id_curso: int, nombre: str = None, descripcion: str = "", modalidad: str = "virtual", capacidad: int = 30, categoria_id: int = None, imagen_url: str = None, datos: CursoBody = None, usuario: dict = Depends(verificar_rol(["administrador"]))):
    n = nombre if nombre is not None else (datos.nombre if datos else None)
    if n is None:
        raise HTTPException(status_code=422, detail="Falta el nombre del curso")
    desc = datos.descripcion if datos else descripcion
    mod = datos.modalidad if datos else modalidad
    cap = datos.capacidad if datos else capacidad
    db = Session(bind=engine)
    try:
        c = db.query(Curso).filter(Curso.id == id_curso).first()
        if not c:
            raise HTTPException(status_code=404, detail="Curso no encontrado")
        c.nombre = n
        c.descripcion = desc
        c.modalidad = mod
        c.capacidad = cap
        cat_id = (datos.categoria_id if datos else None) if datos else categoria_id
        if cat_id is not None:
            c.categoria_id = cat_id
        img = (datos.imagen_url if hasattr(datos, "imagen_url") else None) if datos else imagen_url
        if img:
            c.imagen_url = img
        db.commit()
        return {"mensaje": "Curso actualizado correctamente", "id": c.id}
    finally:
        db.close()

@router.patch("/cursos/{id_curso}/estado")
def cambiar_estado_curso(id_curso: int, activo: bool = None, datos: EstadoCursoBody = None, usuario: dict = Depends(verificar_rol(["administrador"]))):
    valor = activo if activo is not None else (datos.activo if datos else None)
    if valor is None:
        raise HTTPException(status_code=422, detail="Falta el estado (activo)")
    db = Session(bind=engine)
    try:
        c = db.query(Curso).filter(Curso.id == id_curso).first()
        if not c:
            raise HTTPException(status_code=404, detail="Curso no encontrado")
        c.activo = valor
        db.commit()
        return {"mensaje": "Estado de curso actualizado", "id": c.id, "activo": c.activo}
    finally:
        db.close()
