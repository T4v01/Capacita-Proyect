
from sqlalchemy import Column, Integer, DateTime, String, ForeignKey
from sqlalchemy.sql import func
from app.database import Base


class Matricula(Base):
    __tablename__ = "matriculas"

    id = Column(Integer, primary_key=True, index=True)

    estudiante_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False
    )

    clase_id = Column(
        Integer,
        ForeignKey("clases.id"),
        nullable=False
    )

    fecha_matricula = Column(
        DateTime,
        nullable=False,
        server_default=func.now()
    )

    estado = Column(
        String(20),
        nullable=False,
        default="activa"
    )

    codigo_constancia = Column(String(30), nullable=True, unique=True)
    constancia_emitida_en = Column(DateTime, nullable=True)
