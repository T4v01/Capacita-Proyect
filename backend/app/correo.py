import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from dotenv import load_dotenv

load_dotenv()

SMTP_HOST = os.getenv("SMTP_HOST", "")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USUARIO = os.getenv("SMTP_USUARIO", "")
SMTP_CLAVE = os.getenv("SMTP_CLAVE", "")
SMTP_DESDE = os.getenv("SMTP_DESDE", "noreply@capacita.local")

def enviar_correo(destinatario: str, asunto: str, cuerpo: str):
    if not SMTP_HOST or SMTP_HOST == "smtp.example.com":
        print(f"[SMTP SIMULADO] Para: {destinatario} | Asunto: {asunto} | Cuerpo: {cuerpo}")
        return
    try:
        msg = MIMEMultipart()
        msg["From"] = SMTP_DESDE
        msg["To"] = destinatario
        msg["Subject"] = asunto
        msg.attach(MIMEText(cuerpo, "plain"))

        server = smtplib.SMTP(SMTP_HOST, SMTP_PORT)
        server.starttls()
        if SMTP_USUARIO and SMTP_CLAVE:
            server.login(SMTP_USUARIO, SMTP_CLAVE)
        server.sendmail(SMTP_DESDE, destinatario, msg.as_string())
        server.quit()
    except Exception as e:
        print(f"[SMTP ERROR] No se pudo enviar correo a {destinatario}: {e}")
