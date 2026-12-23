import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registrarUsuario } from "../services/api";
import { IconoOjo, IconoOjoOff, IconoCheck, IconoX } from "../components/icons";

export default function Registro() {
  const [nombres, setNombres] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("estudiante");
  const [mostrarPass, setMostrarPass] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState(false);
  const navigate = useNavigate();

  // Reglas de contraseña
  const tieneLongitud = password.length >= 8;
  const tieneMayuscula = /[A-Z]/.test(password);
  const tieneNumero = /[0-9]/.test(password);
  const tieneSimbolo = /[^A-Za-z0-9]/.test(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tieneLongitud || !tieneMayuscula || !tieneNumero || !tieneSimbolo) {
      setError("La contraseña no cumple con todas las reglas de seguridad.");
      return;
    }
    setError("");
    setCargando(true);
    try {
      await registrarUsuario({
        nombres,
        apellidos,
        correo,
        password,
        rol_id: rol === "docente" ? 2 : 1 // BD: 1: Estudiante, 2: Docente, 3: Administrador
      });
      setExito(true);
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(err.message || "No se pudo completar el registro");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="auth-layout">
      {/* Brand Panel */}
      <div className="auth-brand-panel">
        <div className="brand-logo">
          <div style={{
            width: "36px",
            height: "36px",
            borderRadius: "10px",
            background: "linear-gradient(135deg, #818cf8 0%, #6D28D9 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontWeight: "bold",
            fontSize: "18px"
          }}>C</div>
          <span>Capacita</span>
        </div>

        <div className="brand-content">
          <h1>Únete a nuestra comunidad educativa</h1>
          <p>Crea tu cuenta hoy mismo y accede a cientos de clases profesionales impartidas por expertos.</p>

          <div className="brand-benefits">
            <div className="benefit-item">
              <div className="benefit-check"><IconoCheck size={14} /></div>
              <span>Regístrate como Estudiante o Docente</span>
            </div>
            <div className="benefit-item">
              <div className="benefit-check"><IconoCheck size={14} /></div>
              <span>Seguridad avanzada y protección de datos</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: "13px", color: "#94a3b8" }}>
          © 2026 Capacita v2. Todos los derechos reservados.
        </div>
      </div>

      {/* Form Container */}
      <div className="auth-form-container">
        <div className="auth-card" style={{ maxWidth: "480px" }}>
          <h2>Crear Cuenta</h2>
          <p className="subtitle">Completa tus datos para registrarte en la plataforma</p>

          {error && <div className="error-banner">{error}</div>}
          {exito && <div className="success-banner">¡Registro exitoso! Redirigiendo al login...</div>}

          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div className="form-group">
                <label>Nombres</label>
                <input
                  type="text"
                  required
                  placeholder="Tus nombres"
                  value={nombres}
                  onChange={(e) => setNombres(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Apellidos</label>
                <input
                  type="text"
                  required
                  placeholder="Tus apellidos"
                  value={apellidos}
                  onChange={(e) => setApellidos(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Correo Electrónico</label>
              <input
                type="email"
                required
                placeholder="tu@correo.com"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Contraseña</label>
              <div className="input-with-icon">
                <input
                  type={mostrarPass ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setMostrarPass(!mostrarPass)}
                >
                  {mostrarPass ? <IconoOjoOff size={18} /> : <IconoOjo size={18} />}
                </button>
              </div>

              {/* Reglas visibles en vivo */}
              <div style={{ marginTop: "8px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px", fontSize: "12px" }}>
                <div style={{ color: tieneLongitud ? "var(--success)" : "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                  {tieneLongitud ? <IconoCheck size={14} /> : <IconoX size={14} />} Mínimo 8 caracteres
                </div>
                <div style={{ color: tieneMayuscula ? "var(--success)" : "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                  {tieneMayuscula ? <IconoCheck size={14} /> : <IconoX size={14} />} Una mayúscula
                </div>
                <div style={{ color: tieneNumero ? "var(--success)" : "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                  {tieneNumero ? <IconoCheck size={14} /> : <IconoX size={14} />} Un número
                </div>
                <div style={{ color: tieneSimbolo ? "var(--success)" : "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                  {tieneSimbolo ? <IconoCheck size={14} /> : <IconoX size={14} />} Un símbolo
                </div>
              </div>
            </div>

            <div className="form-group">
              <label>Tipo de Cuenta</label>
              <div className="role-selector-grid">
                <div
                  className={`role-card ${rol === "estudiante" ? "active" : ""}`}
                  onClick={() => setRol("estudiante")}
                >
                  <strong>Estudiante</strong>
                  <span>Aprende</span>
                </div>
                <div
                  className={`role-card ${rol === "docente" ? "active" : ""}`}
                  onClick={() => setRol("docente")}
                >
                  <strong>Docente</strong>
                  <span>Enseña</span>
                </div>
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={cargando || exito}>
              {cargando ? "Registrando..." : "Crear Cuenta"}
            </button>
          </form>

          <div className="auth-footer-link">
            ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
