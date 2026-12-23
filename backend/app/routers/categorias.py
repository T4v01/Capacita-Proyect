from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import engine
from app.models import Categoria
from app.deps import get_usuario_actual, verificar_rol

router = APIRouter()

class EstadoCategoriaBody(BaseModel):
    activo: bool

@router.get("/categorias")
def listar_categorias(usuario: dict = Depends(get_usuario_actual)):
    db = Session(bind=engine)
    try:
        cats = db.query(Categoria).filter(Categoria.activo == True).all()
        return [{"id": cat.id, "nombre": cat.nombre, "descripcion": cat.descripcion} for cat in cats]
    finally:
        db.close()

@router.post("/categorias")
def crear_categoria(nombre: str, descripcion: str = "", usuario: dict = Depends(verificar_rol(["administrador"]))):
    db = Session(bind=engine)
    try:
        if db.query(Categoria).filter(Categoria.nombre == nombre).first():
            raise HTTPException(status_code=400, detail="La categoría ya existe")
        nueva = Categoria(nombre=nombre, descripcion=descripcion)
        db.add(nueva)
        db.commit()
        db.refresh(nueva)
        return {"mensaje": "Categoría creada", "id": nueva.id}
    finally:
        db.close()

@router.patch("/categorias/{id_categoria}/estado")
def cambiar_estado_categoria(id_categoria: int, activo: bool = None, datos: EstadoCategoriaBody = None, usuario: dict = Depends(verificar_rol(["administrador"]))):
    valor = activo if activo is not None else (datos.activo if datos else None)
    if valor is None:
        raise HTTPException(status_code=422, detail="Falta el estado (activo)")
    db = Session(bind=engine)
    try:
        cat = db.query(Categoria).filter(Categoria.id == id_categoria).first()
        if not cat:
            raise HTTPException(status_code=404, detail="Categoría no encontrada")
        cat.activo = valor
        db.commit()
        return {"mensaje": "Estado de categoría actualizado", "id": cat.id, "activo": cat.activo}
    finally:
        db.close()

@router.put("/categorias/{id_categoria}")
def editar_categoria(id_categoria: int, nombre: str = None, descripcion: str = "", datos: dict = None, usuario: dict = Depends(verificar_rol(["administrador"]))):
    db = Session(bind=engine)
    try:
        cat = db.query(Categoria).filter(Categoria.id == id_categoria).first()
        if not cat:
            raise HTTPException(status_code=404, detail="Categoría no encontrada")
        if datos and isinstance(datos, dict):
            n = datos.get("nombre", cat.nombre)
            d = datos.get("descripcion", cat.descripcion or "")
        else:
            if nombre is None:
                raise HTTPException(status_code=422, detail="Falta el nombre de la categoría")
            n, d = nombre, descripcion
        cat.nombre = n
        cat.descripcion = d
        db.commit()
        return {"mensaje": "Categoría actualizada correctamente", "id": cat.id}
    finally:
        db.close()
