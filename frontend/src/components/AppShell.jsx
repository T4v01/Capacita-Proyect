import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import NotificacionesCampana from "./NotificacionesCampana";
import {
  IconoCurso,
  IconoClase,
  IconoUsuario,
  IconoMatricula,
  IconoLogout,
  IconoGrafica
} from "./icons";

export default function AppShell({ children, titulo }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const usuarioStr = localStorage.getItem("usuario");
  const usuario = usuarioStr ? JSON.parse(usuarioStr) : { nombre: "Usuario", correo: "", rol: "estudiante" };
  const rol = usuario.rol || "estudiante";

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/login");
  };

  const getNavItems = () => {
    if (rol === "administrador") {
      return [
        { path: "/administrador", label: "Panel Administrador", icon: <IconoGrafica size={20} /> },
        { path: "/estudiante", label: "Ver Catálogo", icon: <IconoCurso size={20} /> }
      ];
    } else if (rol === "docente") {
      return [
        { path: "/docente", label: "Mis Clases", icon: <IconoClase size={20} /> },
        { path: "/estudiante", label: "Ver Catálogo", icon: <IconoCurso size={20} /> }
      ];
    } else {
      return [
        { path: "/estudiante", label: "Catálogo de Clases", icon: <IconoCurso size={20} /> },
        { path: "/mis-matriculas", label: "Mis Matrículas", icon: <IconoMatricula size={20} /> }
      ];
    }
  };

  const iniciales = usuario.nombre ? usuario.nombre.substring(0, 2).toUpperCase() : "US";

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="app-sidebar">
        <div>
          <div className="sidebar-header">
            <div className="sidebar-logo">
              <div style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                background: "linear-gradient(135deg, #818cf8 0%, var(--primary) 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: "bold"
              }}>C</div>
              <span>Capacita</span>
            </div>
          </div>

          <nav className="sidebar-nav">
            {getNavItems().map((item) => {
              const activo = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-item ${activo ? "active" : ""}`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div>
          <div className="sidebar-role-card">
            <p>Rol activo</p>
            <h4 style={{ textTransform: "capitalize" }}>{rol}</h4>
          </div>

          <div style={{ marginTop: "10px" }}>
            <Link
              to="/verificar-constancia"
              className="nav-item"
              style={{ color: "var(--primary)", background: "var(--primary-light)", marginBottom: "6px" }}
            >
              <span>Verificar Constancia</span>
            </Link>
          </div>

          <button
            onClick={handleLogout}
            className="nav-item"
            style={{ marginTop: "10px", color: "#f87171" }}
          >
            <IconoLogout size={20} />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="app-main">
        <header className="app-topbar">
          <h1 className="topbar-title">{titulo || "Panel Principal"}</h1>

          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <NotificacionesCampana />

            <div className="topbar-user" ref={dropdownRef}>
              <div
                className="user-chip"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <div className="user-avatar">
                  {usuario.foto ? (
                    <img src={`http://127.0.0.1:8000/uploads/${usuario.foto}`} alt="Avatar" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                  ) : (
                    iniciales
                  )}
                </div>
                <div className="user-info-text">
                  <div className="name">{usuario.nombre}</div>
                  <div className="role">{rol}</div>
                </div>
              </div>

              <div className={`user-dropdown ${dropdownOpen ? "show" : ""}`}>
                <button
                  onClick={() => { setDropdownOpen(false); navigate("/perfil"); }}
                  className="dropdown-item"
                >
                  <IconoUsuario size={16} />
                  <span>Mi Perfil</span>
                </button>
                <button
                  onClick={() => { setDropdownOpen(false); handleLogout(); }}
                  className="dropdown-item danger"
                >
                  <IconoLogout size={16} />
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="app-content">
          {children}
        </main>
      </div>
    </div>
  );
}
