import psycopg
conn = psycopg.connect('postgresql://capacita:capacita@localhost:5433/capacita')
cur = conn.cursor()
cur.execute('ALTER TABLE usuarios ALTER COLUMN "passwordHash" DROP NOT NULL;')
conn.commit()
print('passwordHash nullable successfully')
