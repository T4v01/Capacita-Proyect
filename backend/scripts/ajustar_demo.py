"""Ajusta categoria y ubicacion de las clases demo existentes."""
import psycopg2

c = psycopg2.connect('dbname=matriculas user=capacita password=capacita host=localhost port=5433')
cur = c.cursor()
cur.execute("UPDATE cursos SET categoria_id = (SELECT id FROM categorias WHERE nombre = 'Gestion') WHERE id = 1")
cur.execute("UPDATE clases SET lugar = %s, lat = -13.5266, lng = -71.9557 WHERE id = 1", ("UNSAAC - Aula D-1, Av. de la Cultura 733",))
cur.execute("UPDATE clases SET lugar = %s WHERE id = 2", ("Virtual (Zoom / Meet)",))
c.commit()
cur.execute("SELECT c.id, c.lugar, c.lat, c.lng, cur.categoria_id FROM clases c JOIN cursos cur ON c.curso_id = cur.id WHERE c.id IN (1, 2)")
print("clases demo:", cur.fetchall())
