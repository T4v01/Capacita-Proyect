import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  obtenerNotificaciones,
  marcarNotificacionLeida,
  marcarTodasLeidas
} from "../services/api";
import { formatFechaHora } from "../utils/fechas";
import {
  IconoCampana,
  IconoUsuario,
  IconoLogout
} from "./icons";

export default function NotificacionesCampana() {
  const [notificaciones, setNotificaciones] = useState([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  const cargarNotificaciones = async () => {
    try {
      const data = await obtenerNotificaciones();
      setNotificaciones(data.notificaciones || []);
      setNoLeidas(data.no_leidas || 0);
    } catch {
      // silencioso
    }
  };

  useEffect(() => {
    cargarNotificaciones();
    const interval = setInterval(cargarNotificaciones, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLeer = async (n) => {
    if (!n.leido) {
      try {
        await marcarNotificacionLeida(n.id);
        cargarNotificaciones();
      } catch {
        // ok
      }
    }
  };

  const handleMarcarTodas = async () => {
    try {
      await marcarTodasLeidas();
      cargarNotificaciones();
    } catch {
      // ok
    }
  };

  return (
    <div style={{ position: "relative" }} ref={ref}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          background: "var(--bg-color)",
          border: "1px solid var(--border-color)",
          borderRadius: "50%",
          width: "40px",
          height: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          position: "relative",
          color: "var(--text-main)",
          transition: "all 0.2s"
        }}
        title="Notificaciones"
      >
        <IconoCampana size={20} />
        {noLeidas > 0 && (
          <span style={{
            position: "absolute",
            top: "-2px",
            right: "-2px",
            background: "#ef4444",
            color: "white",
            fontSize: "10px",
            fontWeight: "800",
            padding: "2px 6px",
            borderRadius: "10px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
          }}>
            {noLeidas}
          </span>
        )}
      </button>

      {isOpen && (
        <div style={{
          position: "absolute",
          right: 0,
          top: "50px",
          width: "400px",
          background: "white",
          borderRadius: "14px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
          border: "1px solid var(--border-color)",
          zIndex: 1000,
          overflow: "hidden"
        }}>
          <div style={{
            padding: "16px",
            borderBottom: "1px solid var(--border-color)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "var(--bg-color)"
          }}>
            <h4 style={{ margin: 0, fontSize: "15px", fontWeight: "800", color: "var(--text-main)" }}>Notificaciones</h4>
            {noLeidas > 0 && (
              <button
                onClick={handleMarcarTodas}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--primary)",
                  fontSize: "12px",
                  fontWeight: "700",
                  cursor: "pointer"
                }}
              >
                Marcar todas como leídas
              </button>
            )}
          </div>

          <div style={{ maxHeight: "380px", overflowY: "auto" }}>
            {notificaciones.length === 0 ? (
              <div style={{ padding: "30px", textAlign: "center", color: "var(--text-muted)", fontSize: "14px" }}>
                No tienes notificaciones
              </div>
            ) : (
              notificaciones.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleLeer(n)}
                  style={{
                    padding: "14px 16px",
                    borderBottom: "1px solid var(--border-color)",
                    background: n.leido ? "white" : "var(--primary-light)",
                    cursor: "pointer",
                    transition: "background 0.2s"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <strong style={{ fontSize: "13px", color: "var(--text-main)" }}>{n.titulo}</strong>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{formatFechaHora(n.creado_en)}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: "13px", color: "var(--text-muted)", lineHeight: "1.4" }}>{n.mensaje}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
