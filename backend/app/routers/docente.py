from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import engine
from app.models import Clase, Curso, Matricula
from app.deps import verificar_rol

router = APIRouter()

@router.get("/docente/mis-clases")
def listar_mis_clases(usuario: dict = Depends(verificar_rol(["docente"]))):
    db = Session(bind=engine)
    try:
        clases = db.query(Clase, Curso).join(Curso, Clase.curso_id == Curso.id).filter(Clase.docente_id == usuario["id"]).all()
        resultado = []
        for clase, curso in clases:
            ocupados = db.query(Matricula).filter(Matricula.clase_id == clase.id, Matricula.estado.in_(["activa", "pendiente_pago"])).count()
            resultado.append({
                "id": clase.id,
                "clase_id": clase.id,
                "curso": {"id": curso.id, "nombre": curso.nombre},
                "curso_nombre": curso.nombre,
                "modalidad": clase.modalidad,
                "estado": clase.estado,
                "fecha_inicio": clase.fecha_inicio,
                "fecha_fin": clase.fecha_fin,
                "cupo_maximo": clase.cupo_maximo,
                "cupos_ocupados": ocupados,
                "cupos_disponibles": max(0, clase.cupo_maximo - ocupados),
                "precio": float(clase.precio),
                "activo": clase.activo
            })
        return resultado
    finally:
        db.close()

@router.get("/docente/estadisticas")
def estadisticas_docente(usuario: dict = Depends(verificar_rol(["docente"]))):
    db = Session(bind=engine)
    try:
        clases = db.query(Clase).filter(Clase.docente_id == usuario["id"]).all()
        ids = [c.id for c in clases]
        total_estudiantes = db.query(Matricula).filter(Matricula.clase_id.in_(ids), Matricula.estado == "activa").count() if ids else 0
        ingresos = 0.0
        if ids:
            filas = db.query(Clase.precio, func.count(Matricula.id)).join(Matricula, Matricula.clase_id == Clase.id).filter(
                Clase.docente_id == usuario["id"], Matricula.estado == "activa"
            ).group_by(Clase.id).all()
            ingresos = sum(float(precio) * cantidad for precio, cantidad in filas)
        return {
            "clases": len(clases),
            "publicadas": len([c for c in clases if c.estado == "publicada"]),
            "pendientes": len([c for c in clases if c.estado == "pendiente_aprobacion"]),
            "estudiantes": total_estudiantes,
            "ingresos_estimados": round(ingresos, 2)
        }
    finally:
        db.close()

@router.get("/docente/clases/{id_clase}/estudiantes")
def listar_estudiantes_clase(id_clase: int, usuario: dict = Depends(verificar_rol(["docente", "administrador"]))):
    db = Session(bind=engine)
    try:
        clase = db.query(Clase).filter(Clase.id == id_clase).first()
        if not clase:
            raise HTTPException(status_code=404, detail="Clase no encontrada")
        if usuario["rol"] == "docente" and clase.docente_id != usuario["id"]:
            raise HTTPException(status_code=403, detail="Solo puedes ver los estudiantes de tus propias clases")
        filas = (
            db.query(Matricula, Usuario)
            .join(Usuario, Matricula.estudiante_id == Usuario.id)
            .filter(Matricula.clase_id == id_clase)
            .order_by(Matricula.fecha_matricula)
            .all()
        )
        from app.models import Usuario as UModel # or direct reference
        return [
            {
                "id": m.id,
                "estado": m.estado,
                "fecha_matricula": m.fecha_matricula,
                "estudiante": {"id": u.id, "nombres": u.nombres, "apellidos": u.apellidos, "correo": u.correo}
            }
            for m, u in filas
        ]
    finally:
        db.close()
