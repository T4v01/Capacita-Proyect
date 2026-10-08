import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { iniciarSesion } from "../services/api";
import { IconoOjo, IconoOjoOff, IconoCheck } from "../components/icons";

export default function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPass, setMostrarPass] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);
    try {
      const data = await iniciarSesion(correo, password);
      localStorage.setItem("token", data.access_token);
      // La API devuelve los datos del usuario en la raiz de la respuesta
      const usuarioGuardado = {
        id: data.usuario_id,
        nombres: data.nombres,
        apellidos: data.apellidos,
        correo: data.correo,
        rol: data.rol,
        validado: data.validado,
        foto: data.foto
      };
      localStorage.setItem("usuario", JSON.stringify(usuarioGuardado));
      const rol = data.rol;
      if (rol === "administrador") navigate("/administrador");
      else if (rol === "docente") navigate("/docente");
      else navigate("/estudiante");
    } catch (err) {
      setError(err.message || "Credenciales incorrectas");
    } finally {
      setCargando(false);
    }
  };

  const rellenarDemo = (tipo) => {
    if (tipo === "admin") {
      setCorreo("admin@demo.matriculas");
      setPassword("Demo12345!");
    } else if (tipo === "docente") {
      setCorreo("docente@demo.matriculas");
      setPassword("Demo12345!");
    } else {
      setCorreo("estudiante@demo.matriculas");
      setPassword("Demo12345!");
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
          <h1>Sistema de Matrículas e Innovación Educativa</h1>
          <p>Gestiona cursos, clases en vivo, matrículas y pagos seguros desde una plataforma moderna y unificada.</p>

          <div className="brand-benefits">
            <div className="benefit-item">
              <div className="benefit-check"><IconoCheck size={14} /></div>
              <span>Catálogo interactivo de clases y modalidades</span>
            </div>
            <div className="benefit-item">
              <div className="benefit-check"><IconoCheck size={14} /></div>
              <span>Pasarela de pagos integrada y gestión de docentes</span>
            </div>
            <div className="benefit-item">
              <div className="benefit-check"><IconoCheck size={14} /></div>
              <span>Valoraciones y seguimiento en tiempo real</span>
            </div>
          </div>

          <div className="brand-stats">
            <div className="stat-item">
              <h3>+500</h3>
              <p>Clases impartidas</p>
            </div>
            <div className="stat-item">
              <h3>98%</h3>
              <p>Satisfacción</p>
            </div>
          </div>
        </div>

        <div style={{ fontSize: "13px", color: "#94a3b8", display: "flex", flexDirection: "column", gap: "8px" }}>
          <div>© 2026 Capacita v2. Todos los derechos reservados.</div>
          <Link to="/verificar-constancia" style={{ color: "#818cf8", textDecoration: "none", fontWeight: "600" }}>
            Verificar una constancia →
          </Link>
        </div>
      </div>

      {/* Form Container */}
      <div className="auth-form-container">
        <div className="auth-card">
          <h2>Iniciar Sesión</h2>
          <p className="subtitle">Ingresa tus datos para acceder a tu cuenta</p>

          {error && <div className="error-banner">{error}</div>}

          <form onSubmit={handleSubmit}>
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
            </div>

            <button type="submit" className="btn-primary" disabled={cargando}>
              {cargando ? "Iniciando sesión..." : "Ingresar"}
            </button>
          </form>

          {/* Accesos rápidos Demo */}
          <div style={{ marginTop: "24px", borderTop: "1px solid var(--border-color)", paddingTop: "16px" }}>
            <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "10px", fontWeight: "600", textAlign: "center" }}>
              ACCESOS RÁPIDOS DEMO
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
              <button onClick={() => rellenarDemo("estudiante")} className="btn-secondary" style={{ fontSize: "12px", padding: "8px" }}>
                Estudiante
              </button>
              <button onClick={() => rellenarDemo("docente")} className="btn-secondary" style={{ fontSize: "12px", padding: "8px" }}>
                Docente
              </button>
              <button onClick={() => rellenarDemo("admin")} className="btn-secondary" style={{ fontSize: "12px", padding: "8px" }}>
                Admin
              </button>
            </div>
          </div>

          <div className="auth-footer-link">
            ¿No tienes una cuenta? <Link to="/registro">Regístrate aquí</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
