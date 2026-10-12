
from sqlalchemy import Column, Integer, String, Text, Boolean, ForeignKey
from app.database import Base


class Curso(Base):
    __tablename__ = "cursos"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(150), nullable=False)
    descripcion = Column(Text, nullable=True)
    modalidad = Column(String(20), nullable=False)
    capacidad = Column(Integer, nullable=False, default=30)
    categoria_id = Column(Integer, ForeignKey("categorias.id"), nullable=True)
    imagen_url = Column(String(300), nullable=True)
    activo = Column(Boolean, default=True, nullable=False)
