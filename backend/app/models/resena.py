from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.sql import func
from app.database import Base

class Resena(Base):
    __tablename__ = "resenas"
    __table_args__ = (UniqueConstraint('matricula_id', name='uq_matricula_resena'),)

    id = Column(Integer, primary_key=True, index=True)
    matricula_id = Column(Integer, ForeignKey("matriculas.id"), nullable=False)
    puntuacion = Column(Integer, nullable=False) # 1 a 5
    comentario = Column(String(500), nullable=True)
    creado_en = Column(DateTime, nullable=False, server_default=func.now())
    actualizado_en = Column(DateTime, nullable=False, server_default=func.now(), onupdate=func.now())
