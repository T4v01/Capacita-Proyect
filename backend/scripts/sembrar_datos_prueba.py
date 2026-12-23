"""
Siembra datos completos para probar todos los flujos del sistema:
- estudiantes adicionales con nombres realistas
- clases pasadas (nov-dic 2026) con matriculas COMPLETADAS + constancias + resenas
- matriculas activas y pendientes de pago en clases futuras
- pagos manuales pendientes de aprobacion para el admin
- mensajes de ejemplo en una clase
Idempotente: usa correos @capacita.edu.pe y verifica antes de crear.
Ejecutar: venv\\Scripts\\python.exe scripts\\sembrar_datos_prueba.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import secrets
from datetime import datetime
from decimal import Decimal
from app.database import SessionLocal
from app.models import Usuario, Curso, Clase, Matricula, Pago, Resena, Mensaje
from app.security import crear_hash_password
from app.deps import crear_notificacion

ESTUDIANTES = [
    ("Luis", "Fernandez Castillo", "luis.fernandez@capacita.edu.pe"),
    ("Valeria", "Rojas Salazar", "valeria.rojas@capacita.edu.pe"),
    ("Diego", "Mendoza Ttito", "diego.mendoza@capacita.edu.pe"),
    ("Camila", "Oliveira Nina", "camila.oliveira@capacita.edu.pe"),
    ("Sebastian", "Paucar Ramos", "sebastian.paucar@capacita.edu.pe"),
    ("Ximena", "Ccahuana Flores", "ximena.ccahuana@capacita.edu.pe"),
    ("Mateo", "Villca Quispe", "mateo.villca@capacita.edu.pe"),
    ("Luciana", "Bustamante Rios", "luciana.bustamante@capacita.edu.pe"),
]

# (curso_nombre, modalidad, fechas pasadas, cupo, precio, enlace)
CLASES_PASADAS = [
    ("Excel Avanzado para la Gestión Universitaria", "presencial",
     "2026-11-02 18:00", "2026-12-11 20:00", 20, 120.0, None,
     "UNSAAC - Laboratorio 3, Av. de la Cultura 733", -13.5266, -71.9557),
    ("Python para Investigación y Análisis de Datos", "virtual",
     "2026-10-19 19:00", "2026-12-04 21:00", 25, 150.0, "https://meet.google.com/python-2026b",
     "Virtual (Zoom / Meet)", None, None),
    ("Liderazgo y Trabajo en Equipo", "presencial",
     "2026-11-09 18:00", "2026-12-18 20:00", 30, 90.0, None,
     "UNSAAC - Auditorio César Vásquez", -13.5269, -71.9560),
]

# resenas: (indice_estudiante, puntuacion, comentario)
RESENAS_POR_CLASE = [
    [  # Excel
        (0, 5, "Excelente curso, las tablas dinámicas me sirvieron de inmediato para mi trabajo en la facultad."),
        (1, 4, "Muy buen docente y material práctico. Me hubiera gustado más sesiones de dashboards."),
        (2, 5, "Totalmente recomendable, aprendí a automatizar reportes que antes tomaban horas."),
        (4, 4, "Buen ritmo de clases y ejercicios reales. El laboratorio es cómodo."),
    ],
    [  # Python
        (1, 5, "El docente explica pandas de forma muy clara, ideal para empezar en análisis de datos."),
        (3, 5, "Me encantó el proyecto final con datos reales. Las sesiones grabadas ayudan muchísimo."),
        (5, 4, "Curso sólido para investigadores. Solo pediría más tiempo para visualización de datos."),
        (6, 5, "Pasé de cero a hacer mis primeros gráficos con matplotlib. Gracias!"),
    ],
    [  # Liderazgo
        (0, 4, "Dinámicas muy participativas, salí con herramientas aplicables a mi grupo de estudio."),
        (2, 5, "El taller de comunicación asertiva fue lo mejor. Muy recomendado."),
        (4, 5, "Gran ambiente y el docente tiene mucha experiencia conduciendo equipos."),
        (7, 4, "Buen contenido, aunque las sesiones del viernes se hacían un poco largas."),
    ],
]


def main():
    db = SessionLocal()
    try:
        # 1. estudiantes
        estudiantes = []
        for n, a, correo in ESTUDIANTES:
            u = db.query(Usuario).filter(Usuario.correo == correo).first()
            if not u:
                u = Usuario(nombres=n, apellidos=a, correo=correo,
                            password_hash=crear_hash_password("Estudiante2026!"),
                            rol_id=3 if False else 1, validado=True, activo=True)
                db.add(u)
                db.flush()
            estudiantes.append(u)
        db.commit()
        print(f"estudiantes listos: {len(estudiantes)}")

        # 2. clases pasadas (publicadas)
        clases_pasadas = []
        docente = db.query(Usuario).filter(Usuario.rol_id == 2, Usuario.validado == True).first()
        for curso_nombre, mod, fi, ff, cupo, precio, enlace, lugar, lat, lng in CLASES_PASADAS:
            curso = db.query(Curso).filter(Curso.nombre == curso_nombre).first()
            if not curso:
                print(f"AVISO: curso no encontrado: {curso_nombre}")
                continue
            clase = db.query(Clase).filter(
                Clase.curso_id == curso.id,
                Clase.fecha_inicio == datetime.strptime(fi, "%Y-%m-%d %H:%M")
            ).first()
            if not clase:
                clase = Clase(
                    curso_id=curso.id, docente_id=docente.id, modalidad=mod,
                    fecha_inicio=datetime.strptime(fi, "%Y-%m-%d %H:%M"),
                    fecha_fin=datetime.strptime(ff, "%Y-%m-%d %H:%M"),
                    cupo_maximo=cupo, precio=Decimal(str(precio)),
                    enlace_virtual=enlace, lugar=lugar, lat=lat, lng=lng,
                    estado="publicada", activo=True
                )
                db.add(clase)
                db.flush()
            clases_pasadas.append(clase)
        db.commit()
        print(f"clases pasadas: {len(clases_pasadas)}")

        # 3. matriculas completadas + constancias + resenas
        ahora = datetime.utcnow()
        for clase, resenas in zip(clases_pasadas, RESENAS_POR_CLASE):
            for idx_est, puntuacion, comentario in resenas:
                est = estudiantes[idx_est]
                m = db.query(Matricula).filter(
                    Matricula.clase_id == clase.id,
                    Matricula.estudiante_id == est.id
                ).first()
                if not m:
                    m = Matricula(estudiante_id=est.id, clase_id=clase.id, estado="completada")
                    db.add(m)
                    db.flush()
                m.estado = "completada"
                if not m.codigo_constancia:
                    m.codigo_constancia = f"CAP-{secrets.token_hex(4).upper()}-{secrets.token_hex(4).upper()}"
                    m.constancia_emitida_en = ahora
                if not db.query(Resena).filter(Resena.matricula_id == m.id).first():
                    db.add(Resena(matricula_id=m.id, puntuacion=puntuacion, comentario=comentario))
            # cupos ocupados coherentes
        db.commit()
        print("matriculas completadas + constancias + resenas listas")

        # 4. matriculas activas futuras (para que el docente vea estudiantes)
        futuras = db.query(Clase).filter(Clase.estado == "publicada", Clase.fecha_inicio > ahora).all()
        creadas = 0
        if futuras:
            for i, clase in enumerate(futuras[:6]):
                est = estudiantes[i % len(estudiantes)]
                ya = db.query(Matricula).filter(
                    Matricula.clase_id == clase.id, Matricula.estudiante_id == est.id
                ).first()
                if ya:
                    continue
                estado = "pendiente_pago" if float(clase.precio) > 0 else "activa"
                db.add(Matricula(estudiante_id=est.id, clase_id=clase.id, estado=estado))
                creadas += 1
        db.commit()
        print(f"matriculas futuras creadas: {creadas}")

        # 5. pagos manuales pendientes de aprobacion (para el panel de pagos del admin)
        pendientes = db.query(Matricula).filter(Matricula.estado == "pendiente_pago").all()
        pagos_creados = 0
        for m in pendientes[:2]:
            ya = db.query(Pago).filter(Pago.matricula_id == m.id).first()
            if ya:
                continue
            clase = db.query(Clase).filter(Clase.id == m.clase_id).first()
            est = db.query(Usuario).filter(Usuario.id == m.estudiante_id).first()
            db.add(Pago(
                matricula_id=m.id,
                monto=clase.precio,
                estado="pendiente_aprobacion",
                metodo="yape" if pagos_creados == 0 else "plin",
                referencia_manual=f"YAPE-{secrets.token_hex(3).upper()}" if pagos_creados == 0 else f"PLIN-{secrets.token_hex(3).upper()}"
            ))
            pagos_creados += 1
        db.commit()
        print(f"pagos pendientes de aprobacion: {pagos_creados}")

        # 6. mensajes de ejemplo en la primera clase futura
        if futuras:
            clase = futuras[0]
            hay = db.query(Mensaje).filter(Mensaje.clase_id == clase.id).first()
            if not hay:
                est = estudiantes[0]
                docente_c = db.query(Usuario).filter(Usuario.id == clase.docente_id).first()
                db.add(Mensaje(clase_id=clase.id, usuario_id=est.id,
                               contenido="Hola docente, las sesiones serán grabadas para repasar después?"))
                db.add(Mensaje(clase_id=clase.id, usuario_id=docente_c.id,
                               contenido="Hola, sí. Todas las sesiones quedan grabadas y las comparto por este mismo medio."))
                db.commit()
                print("mensajes de ejemplo creados")

        # resumen
        from sqlalchemy import func
        print("--- resumen de la base de datos ---")
        print("usuarios:", db.query(Usuario).count())
        print("cursos:", db.query(Curso).count())
        print("clases:", db.query(Clase).count())
        print("matriculas:", db.query(Matricula).count())
        print("resenas:", db.query(Resena).count())
        print("pagos:", db.query(Pago).count())
        print("constancias:", db.query(Matricula).filter(Matricula.codigo_constancia != None).count())
    finally:
        db.close()


if __name__ == "__main__":
    main()
