import psycopg
conn = psycopg.connect('postgresql://capacita:capacita@localhost:5433/capacita')
cur = conn.cursor()
cur.execute('ALTER TABLE pagos ALTER COLUMN "inscripcionId" DROP NOT NULL;')
conn.commit()
print('inscripcionId constraint dropped')
