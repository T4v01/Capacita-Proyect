import React, { useState, useEffect } from "react";
import { obtenerMensajesClase, enviarMensajeClase } from "../services/api";
import { formatFechaHora } from "../utils/fechas";
import { IconoMensaje } from "./icons";

export default function SeccionMensajes({ claseId, puedeEscribir = true }) {
  const [mensajes, setMensajes] = useState([]);
  const [contenido, setContenido] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const usuarioStr = localStorage.getItem("usuario");
  const usuario = usuarioStr ? JSON.parse(usuarioStr) : {};

  const cargarMensajes = async () => {
    try {
      const data = await obtenerMensajesClase(claseId);
      setMensajes(data || []);
    } catch (err) {
      setError(err.message || "No se pudieron cargar los mensajes");
    }
  };

  useEffect(() => {
    cargarMensajes();
    const interval = setInterval(cargarMensajes, 10000);
    return () => clearInterval(interval);
  }, [claseId]);

  const enviar = async (e) => {
    e.preventDefault();
    if (!contenido.trim()) return;
    setEnviando(true);
    try {
      await enviarMensajeClase(claseId, contenido.trim());
      setContenido("");
      cargarMensajes();
    } catch (err) {
      alert(err.message || "No se pudo enviar el mensaje");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div style={{ background: "white", borderRadius: "var(--radius)", padding: "24px", boxShadow: "var(--shadow)", border: "1px solid var(--border-color)", marginTop: "24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
        <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "var(--primary-light)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <IconoMensaje size={18} />
        </div>
        <h3 style={{ margin: 0, fontSize: "18px", color: "var(--text-main)" }}>Mensajes de la Clase</h3>
      </div>

      {error && <p style={{ color: "var(--danger)", fontSize: "13px" }}>{error}</p>}

      <div style={{ maxHeight: "350px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px", paddingRight: "4px" }}>
        {mensajes.length === 0 ? (
          <div style={{ padding: "30px", textAlign: "center", color: "var(--text-muted)", fontSize: "14px", background: "var(--bg-color)", borderRadius: "10px" }}>
            No hay mensajes en esta clase todavía. ¡Sé el primero en escribir!
          </div>
        ) : (
          mensajes.map((m) => {
            const esMio = m.autor === usuario.nombres || m.es_docente && usuario.rol === "docente";
            return (
              <div
                key={m.id}
                style={{
                  alignSelf: m.es_docente ? "flex-end" : "flex-start",
                  background: m.es_docente ? "var(--primary-light)" : "var(--bg-color)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "12px",
                  padding: "12px 16px",
                  maxWidth: "75%",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", marginBottom: "4px" }}>
                  <strong style={{ fontSize: "12px", color: m.es_docente ? "var(--primary)" : "var(--text-main)" }}>
                    {m.autor} {m.es_docente && "(Docente)"}
                  </strong>
                  <span style={{ fontSize: "10px", color: "var(--text-muted)" }}>{formatFechaHora(m.creado_en)}</span>
                </div>
                <p style={{ margin: 0, fontSize: "14px", color: "var(--text-main)", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{m.contenido}</p>
              </div>
            );
          })
        )}
      </div>

      {puedeEscribir && (
        <form onSubmit={enviar} style={{ display: "flex", gap: "10px" }}>
          <input
            type="text"
            className="search-input"
            style={{ flex: 1, borderRadius: "8px", padding: "10px 14px", fontSize: "14px" }}
            placeholder="Escribe un mensaje para la clase..."
            value={contenido}
            onChange={(e) => setContenido(e.target.value)}
          />
          <button
            type="submit"
            className="btn-primary"
            disabled={enviando || !contenido.trim()}
            style={{ padding: "10px 20px" }}
          >
            {enviando ? "Enviando..." : "Enviar"}
          </button>
        </form>
      )}
    </div>
  );
}
