import React, { useState } from "react";
import AppShell from "../components/AppShell";
import { IconoOjo, IconoOjoOff } from "../components/icons";

export default function Perfil() {
  const usuarioStr = localStorage.getItem("usuario");
  const usuarioInicial = usuarioStr ? JSON.parse(usuarioStr) : { nombres: "", apellidos: "", correo: "", rol: "" };

  const [nombres, setNombres] = useState(usuarioInicial.nombres || "");
  const [apellidos, setApellidos] = useState(usuarioInicial.apellidos || "");
  const [fotoUrl, setFotoUrl] = useState(usuarioInicial.foto || "");
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [mostrarPass, setMostrarPass] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [fotoArchivo, setFotoArchivo] = useState(null);

  const handleActualizarPerfil = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");
    setCargando(true);
    try {
      const token = localStorage.getItem("token");
      // Subir foto si existe
      if (fotoArchivo) {
        const formData = new FormData();
        formData.append("file", fotoArchivo);
        const respFoto = await fetch("http://127.0.0.1:8000/usuarios/yo/foto", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData
        });
        if (respFoto.ok) {
          const fotoData = await respFoto.json();
          setFotoUrl(fotoData.foto);
          const actualizado = JSON.parse(localStorage.getItem("usuario") || "{}");
          actualizado.foto = fotoData.foto;
          localStorage.setItem("usuario", JSON.stringify(actualizado));
        }
      }

      // Actualizar datos de nombres/apellidos o contraseña si se ingresó
      const body = { nombres, apellidos };
      if (passwordNueva) {
        body.password_actual = passwordActual;
        body.password_nueva = passwordNueva;
      }

      const resp = await fetch("http://127.0.0.1:8000/usuarios/yo", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(typeof data.detail === "string" ? data.detail : "No se pudo actualizar el perfil");
      }

      const actualizado = JSON.parse(localStorage.getItem("usuario") || "{}");
      actualizado.nombres = nombres;
      actualizado.apellidos = apellidos;
      localStorage.setItem("usuario", JSON.stringify(actualizado));
      setMensaje("Perfil actualizado correctamente.");
      setTimeout(() => setMensaje(""), 4000);
    } catch (err) {
      setError(err.message || "Error al actualizar perfil");
    } finally {
      setCargando(false);
    }
  };

  const iniciales = nombres ? nombres.substring(0, 2).toUpperCase() : "US";

  return (
    <AppShell titulo="Mi Perfil">
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        <div className="admin-card">
          <div style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "30px" }}>
            <div style={{
              width: "72px",
              height: "72px",
              borderRadius: "50%",
              background: "var(--primary)",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: "bold",
              overflow: "hidden"
            }}>
              {fotoUrl ? (
                <img src={`http://127.0.0.1:8000${fotoUrl}`} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                iniciales
              )}
            </div>
            <div>
              <h3 style={{ margin: "0 0 4px 0", fontSize: "20px" }}>{nombres} {apellidos}</h3>
              <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "14px", textTransform: "capitalize" }}>{usuarioInicial.rol}</p>
            </div>
          </div>

          {error && <div className="error-banner">{error}</div>}
          {mensaje && <div className="success-banner">{mensaje}</div>}

          <form onSubmit={handleActualizarPerfil}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              <div className="form-group">
                <label>Nombres</label>
                <input
                  type="text"
                  required
                  value={nombres}
                  onChange={(e) => setNombres(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Apellidos</label>
                <input
                  type="text"
                  required
                  value={apellidos}
                  onChange={(e) => setApellidos(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Correo Electrónico (No modificable)</label>
              <input
                type="email"
                disabled
                value={usuarioInicial.correo}
                style={{ background: "var(--bg-color)", cursor: "not-allowed" }}
              />
            </div>

            <div className="form-group">
              <label>Actualizar Foto de Perfil</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFotoArchivo(e.target.files[0])}
                style={{ padding: "8px" }}
              />
            </div>

            <hr style={{ border: "none", borderTop: "1px solid var(--border-color)", margin: "24px 0" }} />

            <h4 style={{ margin: "0 0 16px 0", fontSize: "16px" }}>Cambiar Contraseña (opcional)</h4>

            <div className="form-group">
              <label>Contraseña Actual</label>
              <input
                type="password"
                placeholder="••••••••"
                value={passwordActual}
                onChange={(e) => setPasswordActual(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Nueva Contraseña</label>
              <div className="input-with-icon">
                <input
                  type={mostrarPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={passwordNueva}
                  onChange={(e) => setPasswordNueva(e.target.value)}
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

            <button type="submit" className="btn-primary" disabled={cargando} style={{ marginTop: "10px" }}>
              {cargando ? "Guardando cambios..." : "Guardar Cambios"}
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
