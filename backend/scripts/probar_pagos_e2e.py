"""Verificacion E2E del flujo de pagos con comprobante (HU-74).
Ejecutar con la API corriendo: venv/Scripts/python.exe scripts/probar_pagos_e2e.py"""
import requests

BASE = "http://127.0.0.1:8000"


def main():
    adm = requests.post(BASE + "/usuarios/login", json={"correo": "admin@demo.matriculas", "password": "Demo12345!"}).json()
    est = requests.post(BASE + "/usuarios/login", json={"correo": "estudiante@demo.matriculas", "password": "Demo12345!"}).json()
    ha = {"Authorization": "Bearer " + adm["access_token"]}
    he = {"Authorization": "Bearer " + est["access_token"]}

    clases = requests.get(BASE + "/clases", headers=he).json()
    clase = next((c for c in clases if c["precio"] > 0), None)
    if not clase:
        print("AVISO: no hay clases de pago sin matricula para este estudiante")
        return
    m = requests.post(BASE + "/matriculas", json={"clase_id": clase["id"]}, headers=he).json()
    print("matricula:", m.get("estado"), "#" + str(m.get("id")))
    if m.get("estado") != "pendiente_pago":
        print("AVISO: la matricula ya existia o no quedo pendiente de pago")
        return

    r = requests.post(BASE + f"/pagos/manual?matricula_id={m['id']}&referencia_manual=X&metodo=bitcoin", headers=he)
    print("metodo invalido:", r.status_code, "(esperado 400)")
    assert r.status_code == 400

    r = requests.post(BASE + f"/pagos/manual?matricula_id={m['id']}&referencia_manual=YAPE-E2E-{m['id']}&metodo=yape", headers=he)
    print("comprobante:", r.status_code, r.json().get("mensaje", "")[:60])
    assert r.status_code == 200

    pagos = requests.get(BASE + "/admin/pagos", headers=ha).json()
    pago = next((p for p in pagos if p["matricula_id"] == m["id"]), None)
    assert pago and pago["estado"] == "pendiente_aprobacion"

    r = requests.patch(BASE + f"/pagos/{pago['pago_id']}/estado?estado=completado", headers=ha)
    print("confirmacion:", r.status_code, r.json().get("mensaje", "")[:60])
    assert r.status_code == 200

    mis = requests.get(BASE + "/matriculas/mis-matriculas", headers=he).json()
    estado = next((x["estado"] for x in mis if x["id"] == m["id"]), None)
    print("matricula final:", estado)
    assert estado == "activa"
    print("E2E de pagos: OK")


if __name__ == "__main__":
    main()
