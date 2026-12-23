"""
Siembra un catalogo rico y realista para la demostracion del sistema.
Idempotente: si un curso o clase ya existe (por nombre/curso), no lo duplica.
Ejecutar: venv\\Scripts\\python.exe scripts\\sembrar_catalogo.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from datetime import datetime
from decimal import Decimal
from app.database import SessionLocal, Base, engine
from app.models import Categoria, Curso, Usuario, Clase

CATEGORIAS = [
    ("Desarrollo Profesional", "Habilidades blandas, liderazgo y crecimiento profesional"),
    ("Tecnología", "Programación, herramientas digitales y datos"),
    ("Idiomas", "Inglés, quechua y otros idiomas aplicados"),
    ("Gestión", "Administración, finanzas y emprendimiento"),
    ("Salud y Bienestar", "Primeros auxilios, nutrición y vida sana"),
    ("Arte y Cultura", "Expresión artística, patrimonio y cultura"),
]

# (curso, categoria, descripcion, modalidad, [clases])
# Clase: (docente_idx, modalidad, fecha_inicio, fecha_fin, cupo, precio, enlace, lugar, lat, lng)
DOCENTES = []  # se llena al inicio con los docentes existentes

CURSOS = [
    ("Excel Avanzado para la Gestión Universitaria", "Tecnología",
     "Domina tablas dinámicas, funciones avanzadas y dashboards para la gestión académica y administrativa.",
     "presencial",
     [
         (0, "presencial", "2027-03-08 18:00", "2027-04-30 20:00", 25, 120.0, None,
          "UNSAAC - Laboratorio 3, Av. de la Cultura 733", -13.5266, -71.9557),
         (1, "virtual", "2027-05-03 19:00", "2027-06-25 21:00", 30, 120.0, "https://meet.google.com/excel-avanzado",
          "Virtual (Zoom / Meet)", None, None),
     ]),
    ("Python para Investigación y Análisis de Datos", "Tecnología",
     "Aprende Python desde cero aplicado a la investigación: pandas, gráficos y automatización de reportes.",
     "virtual",
     [
         (0, "virtual", "2027-03-15 19:00", "2027-05-07 21:00", 40, 150.0, "https://meet.google.com/python-investigacion",
          "Virtual (Zoom / Meet)", None, None),
     ]),
    ("Inglés Técnico para Profesionales (B1-B2)", "Idiomas",
     "Refuerza tu inglés técnico con énfasis en lectura de papers, presentaciones y entrevistas laborales.",
     "presencial",
     [
         (1, "presencial", "2027-03-10 17:00", "2027-06-25 19:00", 20, 180.0, None,
          "UNSAAC - Aula B-12, Facultad de Letras", -13.5271, -71.9549),
         (0, "virtual", "2027-04-05 19:30", "2027-07-16 21:00", 25, 180.0, "https://meet.google.com/ingles-tecnico",
          "Virtual (Zoom / Meet)", None, None),
     ]),
    ("Quechua Collao Básico", "Idiomas",
     "Curso introductorio de quechua collao con enfoque comunicativo y cultural andino.",
     "presencial",
     [
         (1, "presencial", "2027-03-22 16:00", "2027-05-28 18:00", 30, 60.0, None,
          "Centro Qosqo de Arte Nativo, Av. El Sol 610", -13.5186, -71.9781),
     ]),
    ("Liderazgo y Trabajo en Equipo", "Desarrollo Profesional",
     "Desarrolla habilidades de liderazgo estudiantil, comunicación efectiva y gestión de equipos.",
     "presencial",
     [
         (0, "presencial", "2027-03-12 18:00", "2027-04-23 20:00", 35, 90.0, None,
          "UNSAAC - Auditorio César Vásquez", -13.5269, -71.9560),
     ]),
    ("Oratoria y Presentaciones Efectivas", "Desarrollo Profesional",
     "Vence el miedo escénico y comunica tus ideas con claridad, estructura e impacto.",
     "presencial",
     [
         (1, "presencial", "2027-04-06 18:00", "2027-05-14 20:00", 25, 85.0, None,
          "Centro Cívico de Cusco, Av. de la Cultura 1250", -13.5238, -71.9524),
     ]),
    ("Emprendimiento y Modelo de Negocio", "Gestión",
     "Construye tu modelo de negocio con canvas, validación de mercado y pitch para inversionistas.",
     "virtual",
     [
         (0, "virtual", "2027-03-18 19:00", "2027-05-21 21:00", 30, 110.0, "https://meet.google.com/emprendimiento",
          "Virtual (Zoom / Meet)", None, None),
     ]),
    ("Contabilidad Básica para Emprendedores", "Gestión",
     "Registra, interpreta y controla las finanzas de tu emprendimiento sin complicaciones.",
     "presencial",
     [
         (1, "presencial", "2027-04-12 18:30", "2027-06-18 20:30", 28, 100.0, None,
          "UNSAAC - Aula E-04, Facultad de Economía", -13.5260, -71.9571),
     ]),
    ("Primeros Auxilios y Respuesta a Emergencias", "Salud y Bienestar",
     "Capacitación práctica en primeros auxilios, RCP y manejo de emergencias comunes.",
     "presencial",
     [
         (0, "presencial", "2027-03-25 15:00", "2027-04-30 18:00", 20, 95.0, None,
          "UNSAAC - Patio de Deportes", -13.5259, -71.9585),
     ]),
    ("Nutrición y Rendimiento Académico", "Salud y Bienestar",
     "Aprende a alimentar tu cuerpo y tu mente para un mejor rendimiento académico.",
     "virtual",
     [
         (1, "virtual", "2027-04-19 19:00", "2027-05-28 20:30", 50, 0.0, "https://meet.google.com/nutricion",
          "Virtual (Zoom / Meet)", None, None),
     ]),
    ("Fotografía Digital y Patrimonio Cusqueño", "Arte y Cultura",
     "Técnicas de fotografía digital aplicadas al patrimonio arquitectónico y natural del Cusco.",
     "presencial",
     [
         (0, "presencial", "2027-05-03 14:00", "2027-06-11 17:00", 18, 130.0, None,
          "Plaza Regocijo (salidas a campo)", -13.5178, -71.9789),
     ]),
    ("Mate Tejido Andino: Taller de Diseño", "Arte y Cultura",
     "Taller práctico de tejido andino en telar, con diseño contemporáneo y manejo de tintes naturales.",
     "presencial",
     [
         (1, "presencial", "2027-05-10 15:00", "2027-06-25 18:00", 15, 70.0, None,
          "Centro de Artesanía Ccoriawaylla, San Blas", -13.5153, -71.9770),
     ]),
]


def main():
    db = SessionLocal()
    try:
        # categorias
        cat_map = {}
        for nombre, desc in CATEGORIAS:
            cat = db.query(Categoria).filter(Categoria.nombre == nombre).first()
            if not cat:
                cat = Categoria(nombre=nombre, descripcion=desc, activo=True)
                db.add(cat)
                db.flush()
            cat_map[nombre] = cat.id
        db.commit()
        print(f"categorias: {len(cat_map)} listas")

        # docentes existentes (validados)
        docentes = db.query(Usuario).filter(Usuario.rol_id == 2, Usuario.validado == True).all()
        if not docentes:
            print("ERROR: no hay docentes validados; valida uno primero")
            return
        print(f"docentes disponibles: {[d.nombres + ' ' + d.apellidos for d in docentes]}")

        creados = 0
        for nombre_curso, cat, desc, mod, clases in CURSOS:
            curso = db.query(Curso).filter(Curso.nombre == nombre_curso).first()
            if not curso:
                curso = Curso(
                    nombre=nombre_curso,
                    descripcion=desc,
                    modalidad=mod,
                    capacidad=max(c[4] for c in clases),
                    categoria_id=cat_map[cat],
                    activo=True
                )
                db.add(curso)
                db.flush()
                creados += 1
            for doc_idx, modalidad, fi, ff, cupo, precio, enlace, lugar, lat, lng in clases:
                ya = db.query(Clase).filter(
                    Clase.curso_id == curso.id,
                    Clase.fecha_inicio == datetime.strptime(fi, "%Y-%m-%d %H:%M")
                ).first()
                if ya:
                    continue
                docente = docentes[doc_idx % len(docentes)]
                db.add(Clase(
                    curso_id=curso.id,
                    docente_id=docente.id,
                    modalidad=modalidad,
                    fecha_inicio=datetime.strptime(fi, "%Y-%m-%d %H:%M"),
                    fecha_fin=datetime.strptime(ff, "%Y-%m-%d %H:%M"),
                    cupo_maximo=cupo,
                    precio=Decimal(str(precio)),
                    enlace_virtual=enlace,
                    lugar=lugar,
                    lat=lat,
                    lng=lng,
                    activo=True
                ))
        db.commit()
        print(f"cursos nuevos: {creados}")
        total_clases = db.query(Clase).count()
        print(f"clases totales en el sistema: {total_clases}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
