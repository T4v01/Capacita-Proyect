"""Migraciones para constancias, propuestas de clase, notificaciones y mensajes."""
import psycopg2

c = psycopg2.connect('dbname=matriculas user=capacita password=capacita host=localhost port=5433')
cur = c.cursor()

# constancias en matriculas
cur.execute('ALTER TABLE matriculas ADD COLUMN IF NOT EXISTS codigo_constancia VARCHAR(30)')
cur.execute('ALTER TABLE matriculas ADD COLUMN IF NOT EXISTS constancia_emitida_en TIMESTAMP')
cur.execute('CREATE UNIQUE INDEX IF NOT EXISTS ix_matriculas_codigo_constancia ON matriculas (codigo_constancia)')

# estado de publicacion de la clase (propuesta docente -> admin)
cur.execute("ALTER TABLE clases ADD COLUMN IF NOT EXISTS estado VARCHAR(30) DEFAULT 'publicada'")

# imagen del curso
cur.execute('ALTER TABLE cursos ADD COLUMN IF NOT EXISTS imagen_url VARCHAR(300)')

# notificaciones in-app
cur.execute('''CREATE TABLE IF NOT EXISTS notificaciones (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
    titulo VARCHAR(150) NOT NULL,
    mensaje TEXT NOT NULL,
    tipo VARCHAR(30) NOT NULL DEFAULT 'general',
    leido BOOLEAN NOT NULL DEFAULT FALSE,
    creado_en TIMESTAMP NOT NULL DEFAULT NOW()
)''')

# mensajes por clase (docente <-> estudiantes)
cur.execute('''CREATE TABLE IF NOT EXISTS mensajes (
    id SERIAL PRIMARY KEY,
    clase_id INTEGER NOT NULL REFERENCES clases(id),
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
    contenido TEXT NOT NULL,
    creado_en TIMESTAMP NOT NULL DEFAULT NOW()
)''')

c.commit()
for t in ('matriculas', 'clases', 'cursos'):
    cur.execute('SELECT column_name FROM information_schema.columns WHERE table_name=%s', (t,))
    print(t, [r[0] for r in cur.fetchall()])
cur.execute("SELECT table_name FROM information_schema.tables WHERE table_name IN ('notificaciones','mensajes')")
print('tablas nuevas:', [r[0] for r in cur.fetchall()])
