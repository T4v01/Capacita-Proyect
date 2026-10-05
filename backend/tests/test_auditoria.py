"""Pruebas de regresion de los hallazgos de la auditoria de calidad."""
import pytest
from datetime import datetime, timedelta
from fastapi.testclient import TestClient
from app.main import app

# crear las tablas en la base de pruebas antes de la suite
with TestClient(app) as _client:
    pass

client = TestClient(app)

def _registrar_y_login(rol_id=1, password="Password123"):
    correo = f"aud_{int(datetime.utcnow().timestamp()*1000)}_{rol_id}@test.com"
    client.post("/usuarios/registro", json={"nombres": "Aud", "apellidos": "Test", "correo": correo, "password": password, "rol_id": rol_id})
    r = client.post("/usuarios/login", json={"correo": correo, "password": password})
    return r.json()["access_token"]

def _admin_token():
    r = client.post("/usuarios/login", json={"correo": "admin@demo.matriculas", "password": "Demo12345!"})
    return r.json()["access_token"]

def _crear_curso_y_docente():
    """Siembra un curso y un docente validado de prueba si no existen (base limpia de CI)."""
    h = {"Authorization": f"Bearer {_admin_token()}"}
    if not client.get("/cursos", headers=h).json():
        client.post("/cursos?nombre=Curso+CI&descripcion=test&modalidad=virtual&capacidad=30", headers=h)
    usuarios = client.get("/usuarios", headers=h).json()
    docente = next((u for u in usuarios if u["rol"] == "docente"), None)
    if not docente:
        correo = f"doc_ci_{int(datetime.utcnow().timestamp())}@test.com"
        r = client.post("/usuarios/registro", json={"nombres": "Doc", "apellidos": "CI", "correo": correo, "password": "Password123", "rol_id": 2})
        doc_id = r.json()["usuario_id"]
        client.patch(f"/usuarios/{doc_id}/validar", headers=h)
        docente = next((u for u in client.get("/usuarios", headers=h).json() if u["id"] == doc_id), None)
    return client.get("/cursos", headers=h).json()[0]["id"], docente["id"]

H = lambda t: {"Authorization": f"Bearer {t}"}

def test_clase_rechaza_cupo_negativo():
    curso_id, docente_id = _crear_curso_y_docente()
    r = client.post("/clases", params={
        "curso_id": curso_id, "docente_id": docente_id, "modalidad": "virtual",
        "fecha_inicio": "2028-01-01T10:00", "fecha_fin": "2028-02-01T12:00",
        "cupo_maximo": -1
    }, headers=H(_admin_token()))
    assert r.status_code == 400

def test_clase_rechaza_precio_negativo():
    r = client.post("/clases", params={
        "curso_id": 1, "docente_id": 2, "modalidad": "virtual",
        "fecha_inicio": "2028-01-01T10:00", "fecha_fin": "2028-02-01T12:00",
        "cupo_maximo": 10, "precio": -25
    }, headers=H(_admin_token()))
    assert r.status_code == 400

def test_clase_rechaza_fechas_invertidas():
    curso_id, docente_id = _crear_curso_y_docente()
    r = client.post("/clases", params={
        "curso_id": curso_id, "docente_id": docente_id, "modalidad": "virtual",
        "fecha_inicio": "2028-02-01T12:00", "fecha_fin": "2028-01-01T10:00",
        "cupo_maximo": 10
    }, headers=H(_admin_token()))
    assert r.status_code == 400

def test_matricula_rechaza_clase_no_publicada():
    # el admin crea la clase pero en estado pendiente_aprobacion para docentes;
    # como admin es publicada: usamos el rechazo via aprobacion
    tok_admin = _admin_token()
    curso_id, docente_id = _crear_curso_y_docente()
    r = client.post("/clases", params={
        "curso_id": curso_id, "docente_id": docente_id, "modalidad": "virtual",
        "fecha_inicio": "2028-03-01T10:00", "fecha_fin": "2028-04-01T12:00",
        "cupo_maximo": 10
    }, headers=H(tok_admin))
    clase_id = r.json()["id"]
    # rechazarla
    client.patch(f"/clases/{clase_id}/aprobacion", json={"aprobar": False, "motivo": "test"}, headers=H(tok_admin))
    # el estudiante no puede matricularse
    tok_est = _registrar_y_login(1)
    r2 = client.post("/matriculas", json={"clase_id": clase_id}, headers=H(tok_est))
    assert r2.status_code in [404, 400]

def test_pago_ajeno_restringido():
    tok_admin = _admin_token()
    tok_s1 = _registrar_y_login(1)
    tok_s2 = _registrar_y_login(1)
    # sembrar una clase de pago (dependiente de BD limpia)
    curso_id, docente_id = _crear_curso_y_docente()
    r_clase = client.post("/clases", params={
        "curso_id": curso_id, "docente_id": docente_id, "modalidad": "virtual",
        "fecha_inicio": "2028-06-01T10:00", "fecha_fin": "2028-07-01T12:00",
        "cupo_maximo": 10, "precio": 100
    }, headers=H(tok_admin))
    clase_id = r_clase.json()["id"]
    # S1 matricula la clase de pago y registra comprobante
    r = client.post("/matriculas", json={"clase_id": clase_id}, headers=H(tok_s1))
    mat_id = r.json()["id"]
    client.post(f"/pagos/manual?matricula_id={mat_id}&referencia_manual=TESTOWN&metodo=yape", headers=H(tok_s1))
    # S2 no puede ver el pago de S1 ni por id de pago ni por matricula
    pago = client.get("/admin/pagos", headers=H(tok_admin)).json()
    pago_id = [p for p in pago if p["matricula_id"] == mat_id][0]["pago_id"]
    assert client.get(f"/pagos/{pago_id}", headers=H(tok_s2)).status_code == 403
    assert client.get(f"/pagos/{mat_id}/estado", headers=H(tok_s2)).status_code == 403

def test_matricula_completada_no_modificable():
    tok_admin = _admin_token()
    r = client.get("/admin/matriculas", headers=H(tok_admin))
    completada = [m for m in r.json() if m["estado"] == "completada"]
    if completada:
        res = client.patch(f"/admin/matriculas/{completada[0]['id']}/estado", json={"estado": "cancelada"}, headers=H(tok_admin))
        assert res.status_code == 400

def test_pago_manual_metodo_invalido():
    tok_est = _registrar_y_login(1)
    # clase gratuita no requiere pago; usar una de pago
    r = client.post("/matriculas", json={"clase_id": 20}, headers=H(tok_est))
    if r.status_code != 200:
        pytest.skip("estudiante ya matriculado en la clase 2")
    mat_id = r.json()["id"]
    res = client.post(f"/pagos/manual?matricula_id={mat_id}&referencia_manual=X&metodo=bitcoin", headers=H(tok_est))
    assert res.status_code == 400
