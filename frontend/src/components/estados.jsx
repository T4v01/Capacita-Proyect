import React from "react";
import { IconoBuscador } from "./icons";

export function Cargando({ mensaje = "Cargando datos..." }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "16px" }}>
      <div style={{
        width: "40px",
        height: "40px",
        border: "3px solid var(--border-color)",
        borderTopColor: "var(--primary)",
        borderRadius: "50%",
        animation: "spin 0.8s linear infinite"
      }} />
      <p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: "600", margin: 0 }}>{mensaje}</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function ErrorView({ mensaje = "Ocurrió un error inesperado", onReintentar }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "16px", textAlign: "center" }}>
      <div style={{
        width: "56px",
        height: "56px",
        borderRadius: "50%",
        background: "var(--danger-bg)",
        color: "var(--danger)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "24px",
        fontWeight: "bold"
      }}>!</div>
      <h3 style={{ margin: 0, fontSize: "18px", color: "var(--text-main)" }}>Atención</h3>
      <p style={{ color: "var(--text-muted)", fontSize: "14px", maxWidth: "400px", margin: 0 }}>{mensaje}</p>
      {onReintentar && (
        <button onClick={onReintentar} className="btn-secondary" style={{ marginTop: "10px" }}>
          Reintentar
        </button>
      )}
    </div>
  );
}

export function VacioView({ titulo = "No hay elementos", descripcion = "No se encontraron registros para mostrar en este momento.", accion }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "14px", textAlign: "center" }}>
      <div style={{
        width: "64px",
        height: "64px",
        borderRadius: "50%",
        background: "var(--primary-light)",
        color: "var(--primary)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}>
        <IconoBuscador size={28} />
      </div>
      <h3 style={{ margin: 0, fontSize: "18px", color: "var(--text-main)", fontWeight: "700" }}>{titulo}</h3>
      <p style={{ color: "var(--text-muted)", fontSize: "14px", maxWidth: "420px", margin: 0, lineHeight: "1.5" }}>{descripcion}</p>
      {accion && <div style={{ marginTop: "12px" }}>{accion}</div>}
    </div>
  );
}

export function Estrellas({ puntuacion = 0, onChange, interactive = false, size = 20 }) {
  const [hover, setHover] = React.useState(0);
  return (
    <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
      {[1, 2, 3, 4, 5].map((estrella) => {
        const activa = (hover || puntuacion) >= estrella;
        return (
          <span
            key={estrella}
            style={{ cursor: interactive ? "pointer" : "default", color: activa ? "var(--star)" : "var(--border-color)", transition: "color 0.15s" }}
            onMouseEnter={() => interactive && setHover(estrella)}
            onMouseLeave={() => interactive && setHover(0)}
            onClick={() => interactive && onChange && onChange(estrella)}
          >
            <svg width={size} height={size} viewBox="0 0 24 24" fill={activa ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </span>
        );
      })}
    </div>
  );
}
