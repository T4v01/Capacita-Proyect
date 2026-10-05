from sqlalchemy import Column, Integer, String, DateTime, Numeric, Boolean, ForeignKey, Float
from app.database import Base


class Clase(Base):
    __tablename__ = "clases"

    id = Column(Integer, primary_key=True, index=True)
    curso_id = Column(Integer, ForeignKey("cursos.id"), nullable=False)
    docente_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    modalidad = Column(String(20), nullable=False)
    fecha_inicio = Column(DateTime, nullable=False)
    fecha_fin = Column(DateTime, nullable=False)
    cupo_maximo = Column(Integer, nullable=False)
    precio = Column(Numeric(10, 2), nullable=False, default=0)
    enlace_virtual = Column(String, nullable=True)
    lugar = Column(String(200), nullable=True)
    lat = Column(Float, nullable=True)
    lng = Column(Float, nullable=True)
    estado = Column(String(30), nullable=False, default="publicada") # pendiente_aprobacion, publicada, rechazada
    activo = Column(Boolean, nullable=False, default=True)