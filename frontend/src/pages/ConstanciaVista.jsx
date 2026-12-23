import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { obtenerConstancia } from "../services/api";
import { formatFecha } from "../utils/fechas";
import { IconoFlechaIzquierda, IconoCheck } from "../components/icons";

export default function ConstanciaVista() {
  const { codigo: matriculaId } = useParams();
  const [constancia, setConstancia] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [copiado, setCopiado] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    obtenerConstancia(matriculaId)
      .then((data) => setConstancia(data))
      .catch((err) => setError(err.message || "No se pudo cargar la constancia"))
      .finally(() => setCargando(false));
  }, [matriculaId]);

  const copiarCodigo = () => {
    if (constancia?.codigo) {
      navigator.clipboard.writeText(constancia.codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 3000);
    }
  };

  if (cargando) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-color)" }}>
        <p style={{ fontWeight: "600", color: "var(--text-muted)" }}>Cargando constancia oficial...</p>
      </div>
    );
  }

  if (error || !constancia) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "var(--bg-color)", padding: "20px" }}>
        <div style={{ background: "white", padding: "30px", borderRadius: "16px", textAlign: "center", maxWidth: "450px", border: "1px solid var(--border-color)", boxShadow: "var(--shadow)" }}>
          <h3 style={{ color: "#ef4444", margin: "0 0 12px 0" }}>No disponible</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "14px", margin: "0 0 20px 0" }}>{error || "La constancia no está disponible o la matrícula no ha sido completada."}</p>
          <button onClick={() => navigate("/mis-matriculas")} className="btn-primary">
            Volver a Mis Matrículas
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", padding: "40px 20px" }} className="constancia-container">
      <div className="no-print" style={{ maxWidth: "800px", margin: "0 auto 20px auto" }}>
        <button
          onClick={() => navigate("/mis-matriculas")}
          className="btn-secondary"
          style={{ display: "flex", alignItems: "center", gap: "8px" }}
        >
          <IconoFlechaIzquierda size={16} /> Volver a Mis Matrículas
        </button>
      </div>

      <div style={{
        maxWidth: "800px",
        margin: "0 auto",
        background: "white",
        borderRadius: "20px",
        padding: "50px",
        boxShadow: "0 20px 40px rgba(0,0,0,0.06)",
        border: "4px double var(--primary)",
        position: "relative"
      }}>
        {/* Cabecera Diploma */}
        <div style={{ textAlign: "center", marginBottom: "40px", borderBottom: "2px solid var(--border-color)", paddingBottom: "30px" }}>
          <div style={{
            width: "56px",
            height: "56px",
            borderRadius: "14px",
            background: "linear-gradient(135deg, #818cf8 0%, var(--primary) 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontWeight: "bold",
            fontSize: "26px",
            margin: "0 auto 16px auto",
            boxShadow: "0 8px 16px rgba(99, 102, 241, 0.3)"
          }}>C</div>
          <span style={{ fontSize: "12px", fontWeight: "800", letterSpacing: "3px", color: "var(--primary)", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>
            Instituto de Capacitación e Innovación
          </span>
          <h1 style={{ fontSize: "32px", fontWeight: "900", color: "var(--text-main)", margin: "0 0 10px 0", letterSpacing: "-0.5px" }}>
            CONSTANCIA DE PARTICIPACIÓN
          </h1>
          <p style={{ margin: 0, fontSize: "14px", color: "var(--text-muted)" }}>
            Otorgada de forma oficial por haber culminado satisfactoriamente el programa de capacitación.
          </p>
        </div>

        {/* Cuerpo */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <p style={{ fontSize: "15px", color: "var(--text-muted)", margin: "0 0 12px 0" }}>Se otorga la presente constancia a:</p>
          <h2 style={{ fontSize: "28px", fontWeight: "800", color: "var(--primary)", margin: "0 0 24px 0", borderBottom: "1px solid var(--border-color)", paddingBottom: "16px", display: "inline-block", minWidth: "350px" }}>
            {constancia.estudiante}
          </h2>
          <p style={{ fontSize: "15px", color: "var(--text-main)", lineHeight: "1.8", maxWidth: "600px", margin: "0 auto" }}>
            Por haber participado y aprobado satisfactoriamente la capacitación especializada en el curso:
          </p>
          <h3 style={{ fontSize: "22px", fontWeight: "800", color: "var(--text-main)", margin: "16px 0 24px 0" }}>
            {constancia.curso}
          </h3>
        </div>

        {/* Detalles en Grid */}
        <div style={{
          background: "var(--bg-color)",
          borderRadius: "14px",
          padding: "24px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "20px",
          marginBottom: "40px",
          border: "1px solid var(--border-color)"
        }}>
          <div>
            <span style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>DOCENTE / CAPACITADOR</span>
            <strong style={{ fontSize: "15px", color: "var(--text-main)" }}>{constancia.docente}</strong>
          </div>
          <div>
            <span style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>MODALIDAD</span>
            <strong style={{ fontSize: "15px", color: "var(--text-main)", textTransform: "capitalize" }}>{constancia.modalidad}</strong>
          </div>
          <div>
            <span style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>PERIODO DE DESARROLLO</span>
            <strong style={{ fontSize: "14px", color: "var(--text-main)" }}>{formatFecha(constancia.fecha_inicio)} – {formatFecha(constancia.fecha_fin)}</strong>
          </div>
          <div>
            <span style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>FECHA DE EMISIÓN</span>
            <strong style={{ fontSize: "14px", color: "var(--text-main)" }}>{formatFecha(constancia.emitida_en)}</strong>
          </div>
        </div>

        {/* Código y Validación */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "2px solid var(--border-color)", paddingTop: "30px", flexWrap: "wrap", gap: "20px" }}>
          <div>
            <span style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", fontWeight: "600", marginBottom: "4px" }}>CÓDIGO DE VERIFICACIÓN ÚNICO</span>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <code style={{ fontSize: "16px", fontWeight: "800", fontFamily: "monospace", background: "var(--bg-color)", padding: "6px 12px", borderRadius: "8px", border: "1px solid var(--border-color)", color: "var(--primary)" }}>
                {constancia.codigo}
              </code>
              <button
                onClick={copiarCodigo}
                className="btn-secondary no-print"
                style={{ padding: "6px 14px", fontSize: "13px" }}
              >
                {copiado ? "¡Copiado!" : "Copiar código"}
              </button>
            </div>
          </div>

          <div style={{ textAlign: "right" }} className="constancia-footer-firma">
            <div style={{ width: "160px", borderBottom: "1px solid var(--text-main)", margin: "0 0 6px auto" }}></div>
            <span style={{ fontSize: "13px", fontWeight: "800", color: "var(--text-main)", display: "block" }}>Dirección Académica</span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Capacita v2</span>
          </div>
        </div>

        {/* Botones de acción sin impresión */}
        <div className="no-print" style={{ display: "flex", justifyContent: "center", gap: "16px", marginTop: "40px" }}>
          <button
            onClick={() => window.print()}
            className="btn-primary"
            style={{ padding: "12px 30px", fontSize: "15px" }}
          >
            Imprimir Constancia
          </button>
        </div>
      </div>
    </div>
  );
}
