import pytest
from datetime import datetime, timedelta
from fastapi.testclient import TestClient
from app.main import app

# crear las tablas en la base de pruebas antes de la suite
# (el TestClient dispara el evento startup solo con el context manager)
with TestClient(app) as _client:
    pass

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"estado": "activo"}

def test_registro_y_login_estudiante():
    correo_test = f"estudiante_{int(datetime.utcnow().timestamp())}@test.com"
    res = client.post("/usuarios/registro", json={
        "nombres": "Carlos",
        "apellidos": "Perez",
        "correo": correo_test,
        "password": "Password123",
        "rol_id": 1
    })
    assert res.status_code == 200
    
    res_login = client.post("/usuarios/login", json={
        "correo": correo_test,
        "password": "Password123"
    })
    assert res_login.status_code == 200
    data = res_login.json()
    assert "access_token" in data
    assert data["rol"] == "estudiante"

def test_docente_no_validado_no_puede_crear_clase():
    correo_doc = f"docente_{int(datetime.utcnow().timestamp())}@test.com"
    res_reg = client.post("/usuarios/registro", json={
        "nombres": "Profesor",
        "apellidos": "Loco",
        "correo": correo_doc,
        "password": "Password123",
        "rol_id": 2
    })
    assert res_reg.status_code == 200
    
    res_login = client.post("/usuarios/login", json={
        "correo": correo_doc,
        "password": "Password123"
    })
    assert res_login.status_code == 200
    token = res_login.json()["access_token"]

    headers = {"Authorization": f"Bearer {token}"}
    res = client.post("/clases", json={
        "curso_id": 1,
        "docente_id": 2,
        "modalidad": "virtual",
        "fecha_inicio": str(datetime.utcnow()),
        "fecha_fin": str(datetime.utcnow() + timedelta(hours=2)),
        "cupo_maximo": 20
    }, headers=headers)
    assert res.status_code == 403
    assert res.json()["detail"] == "Tu cuenta aún no fue validada por un administrador"

def test_pago_mercadopago_sin_matricula():
    correo = f"pay_{int(datetime.utcnow().timestamp())}@test.com"
    client.post("/usuarios/registro", json={"nombres": "Pay", "apellidos": "User", "correo": correo, "password": "Password123", "rol_id": 1})
    token = client.post("/usuarios/login", json={"correo": correo, "password": "Password123"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    res = client.post("/pagos/crear-preferencia", params={"matricula_id": 99999}, headers=headers)
    assert res.status_code in [404, 503]

def test_resena_rango_invalido():
    correo = f"res_{int(datetime.utcnow().timestamp())}@test.com"
    client.post("/usuarios/registro", json={"nombres": "Res", "apellidos": "User", "correo": correo, "password": "Password123", "rol_id": 1})
    token = client.post("/usuarios/login", json={"correo": correo, "password": "Password123"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    res = client.post("/matriculas/1/resena", params={"puntuacion": 6, "comentario": "Excelente"}, headers=headers)
    assert res.status_code == 400
    assert res.json()["detail"] == "La puntuación debe ser entre 1 y 5"

def test_foto_perfil_formato_invalido():
    correo = f"foto_{int(datetime.utcnow().timestamp())}@test.com"
    client.post("/usuarios/registro", json={"nombres": "Foto", "apellidos": "User", "correo": correo, "password": "Password123", "rol_id": 1})
    token = client.post("/usuarios/login", json={"correo": correo, "password": "Password123"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    files = {"file": ("test.txt", b"contenido texto", "text/plain")}
    res = client.post("/usuarios/yo/foto", files=files, headers=headers)
    assert res.status_code == 400
    assert "Formato de imagen" in res.json()["detail"]
