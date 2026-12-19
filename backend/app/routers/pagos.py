import os
from decimal import Decimal
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matricula, Clase, Pago, Usuario
from app.deps import get_usuario_actual, verificar_rol, crear_notificacion

router = APIRouter()

@router.post("/pagos/crear-preferencia")
def crear_preferencia_pago(
    matricula_id: int,
    usuario: dict = Depends(verificar_rol(["estudiante"]))
):
    access_token = os.getenv("MERCADOPAGO_ACCESS_TOKEN", "")
    if not access_token:
        raise HTTPException(status_code=503, detail="Pasarela de pagos no configurada (pendiente llaves de MercadoPago).")

    import mercadopago
    sdk = mercadopago.SDK(access_token)

    db = Session(bind=engine)
    try:
        matricula = db.query(Matricula).filter(
            Matricula.id == matricula_id,
            Matricula.estudiante_id == usuario["id"]
        ).first()

        if not matricula:
            raise HTTPException(status_code=404, detail="Matrícula no encontrada")

        clase = db.query(Clase).filter(Clase.id == matricula.clase_id).first()
        if not clase:
            raise HTTPException(status_code=404, detail="Clase no encontrada")

        if clase.precio <= 0:
            raise HTTPException(status_code=400, detail="Esta clase es gratuita, no requiere pago")

        if matricula.estado != "pendiente_pago":
            raise HTTPException(status_code=409, detail="Esta matrícula no tiene pago pendiente")

        preferencia = sdk.preference().create({
            "items": [{
                "title": f"Matrícula: {clase.curso_id} - Clase {clase.id}",
                "quantity": 1,
                "unit_price": float(clase.precio),
                "currency_id": "PEN"
            }],
            "external_reference": str(matricula_id),
            "back_urls": {
                "success": f"{os.getenv('FRONTEND_URL', 'http://localhost:5173')}/matriculas",
                "failure": f"{os.getenv('FRONTEND_URL', 'http://localhost:5173')}/matriculas"
            }
        })

        return {
            "init_point": preferencia["response"]["init_point"],
            "matricula_id": matricula_id
        }
    finally:
        db.close()


@router.post("/pagos/manual")
def registrar_pago_manual(
    matricula_id: int,
    referencia_manual: str,
    metodo: str = "transferencia",
    usuario: dict = Depends(verificar_rol(["estudiante"]))
):
    if metodo not in ["yape", "plin", "transferencia"]:
        raise HTTPException(status_code=400, detail="Método de pago no válido (yape, plin o transferencia)")
    db = Session(bind=engine)
    try:
        matricula = db.query(Matricula).filter(
            Matricula.id == matricula_id,
            Matricula.estudiante_id == usuario["id"]
        ).first()

        if not matricula:
            raise HTTPException(status_code=404, detail="Matrícula no encontrada")

        if matricula.estado != "pendiente_pago":
            raise HTTPException(status_code=409, detail="Esta matrícula no tiene pago pendiente")

        clase = db.query(Clase).filter(Clase.id == matricula.clase_id).first()

        pago_existente = db.query(Pago).filter(Pago.matricula_id == matricula_id).first()
        if pago_existente:
            pago_existente.referencia_manual = referencia_manual
            pago_existente.estado = "pendiente_aprobacion"
            pago_existente.monto = clase.precio if clase else pago_existente.monto
            pago_existente.metodo = metodo
            db.commit()
        else:
            nuevo_pago = Pago(
                matricula_id=matricula_id,
                monto=clase.precio if clase else Decimal("0"),
                estado="pendiente_aprobacion",
                metodo=metodo,
                referencia_manual=referencia_manual
            )
            db.add(nuevo_pago)
            db.commit()

        admins = db.query(Usuario).filter(Usuario.rol_id == 3, Usuario.activo == True).all()
        for a in admins:
            crear_notificacion(
                db, a.id,
                "Comprobante pendiente de aprobación",
                f"El estudiante {usuario['nombres']} {usuario['apellidos']} registró el comprobante \"{referencia_manual}\" para la matrícula #{matricula_id}.",
                "pago"
            )

        return {"mensaje": "Comprobante registrado. Pendiente de aprobación por el administrador."}
    finally:
        db.close()


@router.patch("/pagos/{pago_id}/estado")
def cambiar_estado_pago(
    pago_id: int,
    estado: str,
    usuario: dict = Depends(verificar_rol(["administrador"]))
):
    if estado not in ["completado", "fallido"]:
        raise HTTPException(status_code=400, detail="Estado no válido")

    db = Session(bind=engine)
    try:
        pago = db.query(Pago).filter(Pago.id == pago_id).first()
        if not pago:
            raise HTTPException(status_code=404, detail="Pago no encontrado")

        pago.estado = estado
        db.commit()

        if estado == "completado":
            matricula = db.query(Matricula).filter(
                Matricula.id == pago.matricula_id
            ).first()
            if matricula and matricula.estado == "pendiente_pago":
                clase_pago = db.query(Clase).filter(Clase.id == matricula.clase_id).first()
                ocupados = db.query(Matricula).filter(
                    Matricula.clase_id == matricula.clase_id,
                    Matricula.estado.in_(["activa", "pendiente_pago"]),
                    Matricula.id != matricula.id
                ).count()
                if clase_pago and ocupados >= clase_pago.cupo_maximo:
                    pago.estado = "completado"
                    matricula.estado = "cancelada"
                    db.commit()
                    crear_notificacion(
                        db, matricula.estudiante_id,
                        "Pago confirmado pero sin cupo",
                        "Tu pago fue confirmado pero la clase ya no tenía cupos disponibles. Tu matrícula fue cancelada; comunícate con administración para el reembolso.",
                        "pago"
                    )
                    return {
                        "mensaje": "Pago confirmado, pero la clase no tenía cupos disponibles: la matrícula fue cancelada",
                        "pago_id": pago.id,
                        "estado": pago.estado
                    }
                matricula.estado = "activa"
                db.commit()
                crear_notificacion(
                    db, matricula.estudiante_id,
                    "Pago confirmado",
                    f"Tu pago de S/ {float(pago.monto):.2f} fue confirmado y tu matrícula quedó activa.",
                    "pago"
                )

        return {
            "mensaje": "Estado del pago actualizado correctamente",
            "pago_id": pago.id,
            "estado": pago.estado
        }
    finally:
        db.close()


@router.get("/admin/pagos")
def listar_pagos(
    usuario: dict = Depends(verificar_rol(["administrador"]))
):
    db = Session(bind=engine)
    try:
        pagos = db.query(Pago, Matricula, Usuario).join(
            Matricula, Pago.matricula_id == Matricula.id
        ).join(
            Usuario, Matricula.estudiante_id == Usuario.id
        ).order_by(Pago.creado_en.desc()).all()

        return [
            {
                "pago_id": pago.id,
                "matricula_id": pago.matricula_id,
                "estudiante": f"{u.nombres} {u.apellidos}",
                "monto": float(pago.monto),
                "estado": pago.estado,
                "metodo": pago.metodo,
                "referencia": pago.referencia_mp or pago.referencia_manual or ""
            }
            for pago, matricula, u in pagos
        ]
    finally:
        db.close()


@router.get("/pagos/{matricula_id}/estado")
def verificar_estado_pago(
    matricula_id: int,
    usuario: dict = Depends(get_usuario_actual)
):
    db = Session(bind=engine)
    try:
        matricula = db.query(Matricula).filter(Matricula.id == matricula_id).first()
        es_dueno = matricula and matricula.estudiante_id == usuario["id"]
        if not (es_dueno or usuario["rol"] == "administrador"):
            raise HTTPException(status_code=403, detail="No tienes acceso a este pago")
        pago = db.query(Pago).filter(Pago.matricula_id == matricula_id).first()
        if not pago:
            return {"estado": None, "metodo": None}
        return {"estado": pago.estado, "metodo": pago.metodo}
    finally:
        db.close()


@router.get("/pagos/{id_pago}")
def obtener_estado_pago(id_pago: int, usuario: dict = Depends(get_usuario_actual)):
    db = Session(bind=engine)
    try:
        pago = db.query(Pago).filter(Pago.id == id_pago).first()
        if not pago:
            raise HTTPException(status_code=404, detail="Pago no encontrado")
        matricula = db.query(Matricula).filter(Matricula.id == pago.matricula_id).first()
        es_dueno = matricula and matricula.estudiante_id == usuario["id"]
        if not (es_dueno or usuario["rol"] == "administrador"):
            raise HTTPException(status_code=403, detail="No tienes acceso a este pago")
        return {"pago_id": pago.id, "matricula_id": pago.matricula_id, "monto": float(pago.monto), "estado": pago.estado, "metodo": pago.metodo}
    finally:
        db.close()
