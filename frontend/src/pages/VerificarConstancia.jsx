import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { verificarConstancia } from "../services/api";
import { IconoCheck, IconoX, IconoFlechaIzquierda } from "../components/icons";

export default function VerificarConstancia() {
  const { codigoParam } = useParams();
  const [codigo, setCodigo] = useState(codigoParam || "");
  const [resultado, setResultado] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleVerificar = async (e) => {
    e.preventDefault();
    if (!codigo.trim()) return;
    setCargando(true);
    setError("");
    setResultado(null);
    try {
      const data = await verificarConstancia(codigo.trim());
      setResultado(data);
    } catch (err) {
      setError(err.message || "Error al verificar la constancia");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (codigoParam) {
      setCodigo(codigoParam);
      verificarConstancia(codigoParam)
        .then((data) => setResultado(data))
        .catch((err) => setError(err.message));
    }
  }, [codigoParam]);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-color)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div style={{ width: "100%", maxWidth: "600px" }}>
        <div style={{ marginBottom: "20px" }}>
          <button
            onClick={() => navigate("/login")}
            className="btn-secondary"
            style={{ display: "flex", alignItems: "center", gap: "8px" }}
          >
            <IconoFlechaIzquierda size={16} /> Volver al Inicio de Sesión
          </button>
        </div>

        <div style={{ background: "white", borderRadius: "16px", padding: "30px", boxShadow: "0 10px 25px rgba(0,0,0,0.08)", border: "1px solid var(--border-color)" }}>
          <div style={{ textAlign: "center", marginBottom: "24px" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "linear-gradient(135deg, #818cf8 0%, var(--primary) 100%)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: "bold", fontSize: "22px", margin: "0 auto 12px auto" }}>C</div>
            <h2 style={{ margin: "0 0 6px 0", fontSize: "24px", color: "var(--text-main)" }}>Verificación de Constancias</h2>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--text-muted)" }}>Ingresa el código único de emisión para validar la autenticidad de la constancia.</p>
          </div>

          <form onSubmit={handleVerificar} style={{ display: "flex", gap: "10px", marginBottom: "24px" }}>
            <input
              type="text"
              className="search-input"
              style={{ flex: 1, padding: "12px 16px", fontSize: "15px", borderRadius: "10px", fontFamily: "monospace", textTransform: "uppercase" }}
              placeholder="Ej. CAP-39FE1068-8F4828E0"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={cargando || !codigo.trim()}
              style={{ padding: "12px 24px", borderRadius: "10px" }}
            >
              {cargando ? "Verificando..." : "Verificar"}
            </button>
          </form>

          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #f87171", color: "#991b1b", padding: "16px", borderRadius: "12px", textAlign: "center", fontSize: "14px" }}>
              {error}
            </div>
          )}

          {resultado && (
            <div>
              {resultado.valido ? (
                <div style={{ background: "#f0fdf4", border: "2px solid #22c55e", borderRadius: "14px", padding: "24px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px", borderBottom: "1px solid #bbf7d0", paddingBottom: "12px" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#22c55e", color: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <IconoCheck size={20} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: "18px", color: "#166534" }}>Constancia Válida y Auténtica</h3>
                      <span style={{ fontSize: "12px", color: "#15803d" }}>Emitida oficialmente por Capacita</span>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", fontSize: "14px" }}>
                    <div>
                      <span style={{ display: "block", fontSize: "11px", color: "#15803d", fontWeight: "600" }}>ESTUDIANTE</span>
                      <strong>{resultado.estudiante}</strong>
                    </div>
                    <div>
                      <span style={{ display: "block", fontSize: "11px", color: "#15803d", fontWeight: "600" }}>CORREO</span>
                      <strong>{resultado.correo}</strong>
                    </div>
                    <div style={{ gridColumn: "span 2" }}>
                      <span style={{ display: "block", fontSize: "11px", color: "#15803d", fontWeight: "600" }}>CURSO / CAPACITACIÓN</span>
                      <strong style={{ fontSize: "16px", color: "#166534" }}>{resultado.curso}</strong>
                    </div>
                    <div>
                      <span style={{ display: "block", fontSize: "11px", color: "#15803d", fontWeight: "600" }}>DOCENTE</span>
                      <span>{resultado.docente}</span>
                    </div>
                    <div>
                      <span style={{ display: "block", fontSize: "11px", color: "#15803d", fontWeight: "600" }}>MODALIDAD</span>
                      <span style={{ textTransform: "capitalize" }}>{resultado.modalidad}</span>
                    </div>
                    <div>
                      <span style={{ display: "block", fontSize: "11px", color: "#15803d", fontWeight: "600" }}>FECHA DE EMISIÓN</span>
                      <span>{resultado.emitida_en?.substring(0, 10)}</span>
                    </div>
                    <div>
                      <span style={{ display: "block", fontSize: "11px", color: "#15803d", fontWeight: "600" }}>CÓDIGO ÚNICO</span>
                      <code style={{ fontFamily: "monospace", background: "white", padding: "2px 6px", borderRadius: "4px", border: "1px solid #bbf7d0" }}>{resultado.codigo}</code>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ background: "#fef2f2", border: "2px solid #ef4444", borderRadius: "14px", padding: "24px", textAlign: "center" }}>
                  <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#ef4444", color: "white", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px auto" }}>
                    <IconoX size={24} />
                  </div>
                  <h3 style={{ margin: "0 0 8px 0", fontSize: "18px", color: "#991b1b" }}>Constancia No Válida</h3>
                  <p style={{ margin: 0, fontSize: "14px", color: "#b91c1c" }}>{resultado.mensaje || "No existe constancia registrada con este código."}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
