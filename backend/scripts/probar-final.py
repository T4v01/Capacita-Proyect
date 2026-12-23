import requests
import time

BASE_URL = "http://127.0.0.1:8000"

def probar():
    print("Iniciando pruebas de integración...")
    
    # 1. Health
    res = requests.get(f"{BASE_URL}/health")
    print("Health:", res.status_code, res.json())
    assert res.status_code == 200

    # 2. Registrar Admin
    timestamp = int(time.time())
    admin_correo = f"admin_{timestamp}@test.com"
    res = requests.post(f"{BASE_URL}/usuarios/registro", json={
        "nombres": "Admin", "apellidos": "Master", "correo": admin_correo, "password": "Password123", "rol_id": 3
    })
    print("Registro Admin:", res.status_code, res.json())

    # 3. Login Admin
    res = requests.post(f"{BASE_URL}/usuarios/login", json={"correo": admin_correo, "password": "Password123"})
    admin_token = res.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    print("Login Admin OK")

    # 4. Crear Curso y Categoría
    res = requests.post(f"{BASE_URL}/categorias", params={"nombre": f"Cat_{timestamp}", "descripcion": "Test"}, headers=admin_headers)
    print("Crear Categoría:", res.status_code, res.json())

    res = requests.post(f"{BASE_URL}/cursos", params={"nombre": f"Curso_{timestamp}", "descripcion": "Python Avanzado", "modalidad": "virtual", "capacidad": 25}, headers=admin_headers)
    print("Crear Curso:", res.status_code, res.json())
    curso_id = res.json()["id"]

    # 5. Registrar Docente y Validarlo
    doc_correo = f"doc_{timestamp}@test.com"
    requests.post(f"{BASE_URL}/usuarios/registro", json={"nombres": "Juan", "apellidos": "Maestro", "correo": doc_correo, "password": "Password123", "rol_id": 2})
    
    # Obtener listado de usuarios para sacar el ID del docente
    users = requests.get(f"{BASE_URL}/usuarios", headers=admin_headers).json()
    doc_id = next(u["id"] for u in users if u["correo"] == doc_correo)
    
    res = requests.patch(f"{BASE_URL}/usuarios/{doc_id}/validar", headers=admin_headers)
    print("Validar Docente:", res.status_code, res.json())

    # 6. Crear Clase
    res = requests.post(f"{BASE_URL}/clases", params={
        "curso_id": curso_id, "docente_id": doc_id, "modalidad": "virtual",
        "fecha_inicio": "2026-06-01T10:00:00", "fecha_fin": "2026-06-01T12:00:00",
        "cupo_maximo": 10, "precio": 0.0, "enlace_virtual": "https://meet.google.com/test"
    }, headers=admin_headers)
    print("Crear Clase Gratuita:", res.status_code, res.json())
    clase_id = res.json()["id"]

    # 7. Registrar Estudiante y Matricularse
    est_correo = f"est_{timestamp}@test.com"
    requests.post(f"{BASE_URL}/usuarios/registro", json={"nombres": "Maria", "apellidos": "Gomez", "correo": est_correo, "password": "Password123", "rol_id": 1})
    est_token = requests.post(f"{BASE_URL}/usuarios/login", json={"correo": est_correo, "password": "Password123"}).json()["access_token"]
    est_headers = {"Authorization": f"Bearer {est_token}"}

    res = requests.post(f"{BASE_URL}/matriculas", params={"clase_id": clase_id}, headers=est_headers)
    print("Matrícula Estudiante (Gratis):", res.status_code, res.json())

    print("¡Pruebas finales completadas con éxito!")

if __name__ == "__main__":
    probar()
