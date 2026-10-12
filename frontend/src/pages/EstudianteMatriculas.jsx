import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { obtenerMisMatriculas, cancelarMatricula, crearPreferenciaPago, registrarPagoManual } from "../services/api";
import { formatFechaHora } from "../utils/fechas";
import AppShell from "../components/AppShell";
import { Cargando, ErrorView, VacioView, Estrellas } from "../components/estados";
import { IconoCalendario, IconoReloj, IconoUsuario, IconoMapa } from "../components/icons";

export default function EstudianteMatriculas() {
  const navigate = useNavigate();
  const [matriculas, setMatriculas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("activas");
  const [modalResenaOpen, setModalResenaOpen] = useState(false);
  const [matriculaSeleccionada, setMatriculaSeleccionada] = useState(null);
  const [puntuacion, setPuntuacion] = useState(5);
  const [comentario, setComentario] = useState("");
  const [enviandoResena, setEnviandoResena] = useState(false);
  const [mensajeExito, setMensajeExito] = useState("");
  const [modalPagoOpen, setModalPagoOpen] = useState(false);
  const [matriculaPorPagar, setMatriculaPorPagar] = useState(null);
  const [metodoPago, setMetodoPago] = useState("tarjeta");
  const [referenciaPago, setReferenciaPago] = useState("");
  const [procesandoPago, setProcesandoPago] = useState(false);

  const cargarMatriculas = async () => {
    try {
      const data = await obtenerMisMatriculas();
      setMatriculas(data);
    } catch (err) {
      setError(err.message || "No se pudieron obtener tus matrículas");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarMatriculas();
  }, []);

  const handleCancelar = async (id) => {
    if (!window.confirm("¿Estás seguro de cancelar esta matrícula?")) return;
    try {
      await cancelarMatricula(id);
      setMensajeExito("Matrícula cancelada correctamente.");
      cargarMatriculas();
      setTimeout(() => setMensajeExito(""), 3000);
    } catch (err) {
      alert(err.message || "No se pudo cancelar la matrícula");
    }
  };

  const abrirModalPago = (mat) => {
    setMatriculaPorPagar(mat);
    setMetodoPago("tarjeta");
    setReferenciaPago("");
    setModalPagoOpen(true);
  };

  const confirmarPagoMatricula = async () => {
    if (!matriculaPorPagar) return;
    setProcesandoPago(true);
    try {
      if (metodoPago === "tarjeta") {
        const preferencia = await crearPreferenciaPago(matriculaPorPagar.id);
        window.open(preferencia.init_point, "_blank", "noopener");
        setMensajeExito("Se abrió el checkout de MercadoPago. Tu matrícula quedará activa cuando se confirme el pago.");
      } else {
        if (!referenciaPago.trim()) {
          alert("Ingresa el código de operación de tu pago con Yape o Plin");
          return;
        }
        await registrarPagoManual(matriculaPorPagar.id, referenciaPago.trim(), metodoPago);
        setMensajeExito("Comprobante registrado. Un administrador lo aprobará y tu matrícula quedará activa.");
      }
      setModalPagoOpen(false);
      setMatriculaPorPagar(null);
      setReferenciaPago("");
      cargarMatriculas();
      setTimeout(() => setMensajeExito(""), 6000);
    } catch (err) {
      alert(err.message || "Error al procesar el pago");
    } finally {
      setProcesandoPago(false);
    }
  };

  const abrirModalResena = (mat) => {
    setMatriculaSeleccionada(mat);
    setPuntuacion(5);
    setComentario("");
    setModalResenaOpen(true);
  };

  const enviarResena = async (e) => {
    e.preventDefault();
    if (!matriculaSeleccionada) return;
    setEnviandoResena(true);
    try {
      const token = localStorage.getItem("token");
      const resp = await fetch(`http://127.0.0.1:8000/matriculas/${matriculaSeleccionada.id}/resena`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ puntuacion, comentario })
      });
      if (!resp.ok) {
        const errData = await resp.json();
        throw new Error(typeof errData.detail === "string" ? errData.detail : "Error al guardar reseña");
      }
      setMensajeExito("¡Valoración guardada con éxito!");
      setModalResenaOpen(false);
      cargarMatriculas();
      setTimeout(() => setMensajeExito(""), 3000);
    } catch (err) {
      alert(err.message || "No se pudo enviar la reseña");
    } finally {
      setEnviandoResena(false);
    }
  };

  const matriculasFiltradas = matriculas.filter((m) => {
    if (tab === "activas") return m.estado === "activa" || m.estado === "pendiente_pago";
    return m.estado !== "activa" && m.estado !== "pendiente_pago";
  });

  return (
    <AppShell titulo="Mis Matrículas">
      {mensajeExito && (
        <div className="success-banner" style={{ marginBottom: "20px" }}>
          {mensajeExito}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "24px" }}>
        <button
          onClick={() => setTab("activas")}
          className={`btn-secondary ${tab === "activas" ? "" : ""}`}
          style={{
            background: tab === "activas" ? "var(--primary)" : "white",
            color: tab === "activas" ? "white" : "var(--text-main)",
            borderColor: tab === "activas" ? "var(--primary)" : "var(--border-color)",
            fontWeight: "600"
          }}
        >
          Activas
        </button>
        <button
          onClick={() => setTab("historial")}
          className="btn-secondary"
          style={{
            background: tab === "historial" ? "var(--primary)" : "white",
            color: tab === "historial" ? "white" : "var(--text-main)",
            borderColor: tab === "historial" ? "var(--primary)" : "var(--border-color)",
            fontWeight: "600"
          }}
        >
          Historial / Completadas
        </button>
      </div>

      {cargando && <Cargando mensaje="Cargando tus matrículas..." />}
      {error && <ErrorView mensaje={error} onReintentar={cargarMatriculas} />}

      {!cargando && !error && matriculasFiltradas.length === 0 && (
        <VacioView
          titulo={tab === "activas" ? "No tienes matrículas activas" : "No hay registros en tu historial"}
          descripcion="Explora el catálogo de clases y matricúlate en la que más te guste."
        />
      )}

      {!cargando && !error && matriculasFiltradas.length > 0 && (
        <div className="catalog-grid">
          {matriculasFiltradas.map((mat) => {
            const clase = mat.clase || {};
            const curso = clase.curso || {};
            const docente = clase.docente || {};
            return (
              <div key={mat.id} className="course-card">
                <div className="course-card-header">
                  {curso.imagen_url && (
                    <div style={{ width: "100%", height: "140px", marginBottom: "12px", borderRadius: "10px", overflow: "hidden", background: "#F7F5FB" }}>
                      <img src={curso.imagen_url} alt={curso.nombre} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  )}
                  <span className={`badge ${mat.estado === "activa" ? "success" : mat.estado === "pendiente_pago" ? "warning" : mat.estado === "completada" ? "info" : "danger"}`}>
                    {mat.estado === "pendiente_pago" ? "PENDIENTE DE PAGO" : mat.estado.toUpperCase()}
                  </span>
                  <h3>{curso.nombre || "Clase Matriculada"}</h3>
                </div>

                <div className="course-card-body">
                  <div className="course-meta-list">
                    <div className="course-meta-item">
                      <IconoUsuario size={16} />
                      <span>Docente: <strong>{docente.nombres} {docente.apellidos}</strong></span>
                    </div>
                    <div className="course-meta-item">
                      <IconoMapa size={16} />
                      <span>Modalidad: <strong style={{ textTransform: "capitalize" }}>{clase.modalidad}</strong></span>
                    </div>
                    <div className="course-meta-item">
                      <IconoCalendario size={16} />
                      <span>Fecha Inicio: <strong>{formatFechaHora(clase.fecha_inicio)}</strong></span>
                    </div>
                    <div className="course-meta-item">
                      <IconoReloj size={16} />
                      <span>Matriculado el: <strong>{mat.fecha_matricula?.substring(0, 10)}</strong></span>
                    </div>
                  </div>

                  <div className="course-footer" style={{ gap: "8px", flexWrap: "wrap" }}>
                    {mat.estado === "pendiente_pago" && (
                      <button
                        onClick={() => abrirModalPago(mat)}
                        className="btn-primary btn-sm"
                      >
                        Pagar
                      </button>
                    )}
                    {(mat.estado === "activa" || mat.estado === "pendiente_pago") && (
                      <button
                        onClick={() => handleCancelar(mat.id)}
                        className="btn-secondary btn-sm"
                        style={{ color: "var(--danger)", borderColor: "var(--danger)" }}
                      >
                        Cancelar
                      </button>
                    )}
                    {mat.estado === "completada" && mat.codigo_constancia && (
                      <button
                        onClick={() => navigate(`/constancia/${mat.id}`)}
                        className="btn-primary btn-sm"
                        style={{ background: "linear-gradient(135deg, #10b981 0%, #059669 100%)", borderColor: "#059669" }}
                      >
                        Ver constancia
                      </button>
                    )}
                    {(mat.estado === "completada" || mat.estado === "activa") && (
                      <button
                        onClick={() => abrirModalResena(mat)}
                        className="btn-primary btn-sm"
                      >
                        {mat.resena ? "Editar Valoración" : "Valorar"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Pago */}
      {modalPagoOpen && matriculaPorPagar && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Pagar Matrícula</h3>
              <button className="close-btn" onClick={() => { setModalPagoOpen(false); setReferenciaPago(""); }}>×</button>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <h4 style={{ margin: "0 0 12px 0", fontSize: "16px" }}>{matriculaPorPagar.clase?.curso?.nombre}</h4>
              <div style={{ background: "var(--bg-color)", padding: "12px", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Total a pagar:</span>
                <span style={{ fontSize: "20px", fontWeight: "800", color: "var(--primary)" }}>S/ {Number(matriculaPorPagar.clase?.precio ?? 0).toFixed(2)}</span>
              </div>
            </div>

            <div className="form-group">
              <label>Método de Pago</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "8px" }}>
                <div
                  className={`role-card ${metodoPago === "tarjeta" ? "active" : ""}`}
                  onClick={() => setMetodoPago("tarjeta")}
                  style={{ padding: "14px" }}
                >
                  <strong>Tarjeta</strong>
                  <span>Vía MercadoPago</span>
                </div>
                <div
                  className={`role-card ${metodoPago === "yape" ? "active" : ""}`}
                  onClick={() => setMetodoPago("yape")}
                  style={{ padding: "14px" }}
                >
                  <strong>Yape / Plin</strong>
                  <span>Comprobante</span>
                </div>
              </div>
            </div>

            {metodoPago === "tarjeta" ? (
              <p style={{ fontSize: "13px", color: "var(--text-muted)", margin: "16px 0" }}>
                Se abrirá el checkout seguro de MercadoPago en una pestaña nueva.
              </p>
            ) : (
              <div className="form-group" style={{ margin: "16px 0" }}>
                <label>Código de operación (Yape / Plin)</label>
                <input
                  type="text"
                  value={referenciaPago}
                  onChange={(e) => setReferenciaPago(e.target.value)}
                  placeholder="Ej. 00AB1234"
                />
              </div>
            )}

            <div style={{ display: "flex", gap: "10px", marginTop: "24px" }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ flex: 1 }}
                onClick={() => { setModalPagoOpen(false); setReferenciaPago(""); }}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ flex: 1 }}
                disabled={procesandoPago}
                onClick={confirmarPagoMatricula}
              >
                {procesandoPago ? "Procesando..." : metodoPago === "tarjeta" ? "Pagar con MercadoPago" : "Registrar Comprobante"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Reseña */}
      {modalResenaOpen && matriculaSeleccionada && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Valorar Clase</h3>
              <button className="close-btn" onClick={() => setModalResenaOpen(false)}>×</button>
            </div>

            <form onSubmit={enviarResena}>
              <p style={{ fontSize: "14px", color: "var(--text-muted)", margin: "0 0 16px 0" }}>
                ¿Qué tal te pareció <strong>{matriculaSeleccionada.clase?.curso?.nombre}</strong>?
              </p>

              <div className="form-group" style={{ textAlign: "center", marginBottom: "20px" }}>
                <label style={{ marginBottom: "10px" }}>Puntuación</label>
                <div style={{ display: "inline-block" }}>
                  <Estrellas puntuacion={puntuacion} onChange={setPuntuacion} interactive={true} size={28} />
                </div>
              </div>

              <div className="form-group">
                <label>Comentario (opcional)</label>
                <textarea
                  rows={4}
                  className="search-input"
                  style={{ width: "100%", borderRadius: "8px", resize: "vertical" }}
                  placeholder="Comparte tu experiencia con este curso y docente..."
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setModalResenaOpen(false)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ flex: 1 }}
                  disabled={enviandoResena}
                >
                  {enviandoResena ? "Guardando..." : "Enviar Valoración"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
