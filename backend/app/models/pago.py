from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database import Base

class Pago(Base):
    __tablename__ = "pagos"

    id = Column(Integer, primary_key=True, index=True)
    matricula_id = Column(Integer, ForeignKey("matriculas.id"), nullable=False, unique=True)
    monto = Column(Numeric(10, 2), nullable=False)
    estado = Column(String(30), nullable=False, default="pendiente") # pendiente, pendiente_aprobacion, completado, fallido
    metodo = Column(String(30), nullable=False) # tarjeta, mercado_pago, transferencia
    referencia_mp = Column(String(150), nullable=True)
    referencia_manual = Column(String(150), nullable=True)
    creado_en = Column(DateTime, nullable=False, server_default=func.now())
