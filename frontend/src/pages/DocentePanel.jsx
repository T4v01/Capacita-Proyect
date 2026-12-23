import React, { useState, useEffect } from "react";
import { obtenerMisClases, obtenerEstudiantesClase, obtenerEstadisticasDocente, obtenerCursos, crearClase } from "../services/api";
import { formatFechaHora } from "../utils/fechas";
import AppShell from "../components/AppShell";
import { Cargando, ErrorView, VacioView } from "../components/estados";
import { IconoCalendario, IconoReloj, IconoMapa, IconoDinero, IconoPlus, IconoMensaje } from "../components/icons";
import SeccionMensajes from "../components/SeccionMensajes";

export default function DocentePanel() {
  const [clases, setClases] = useState([]);
  const [estadisticas, setEstadisticas] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [claseSeleccionada, setClaseSeleccionada] = useState(null);
  const [estudiantes, setEstudiantes] = useState([]);
  const [cargandoEstudiantes, setCargandoEstudiantes] = useState(false);
  const [vistaMensajesClaseId, setVistaMensajesClaseId] = useState(null);

  // Modal proponer clase
  const [modalProponerOpen, setModalProponerOpen] = useState(false);
  const [cursos, setCursos] = useState([]);
  const [cursoId, setCursoId] = useState("");
  const [modalidad, setModalidad] = useState("virtual");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [cupos, setCupos] = useState(20);
  const [precio, setPrecio] = useState(0);
  const [lugar, setLugar] = useState("");
  const [lat, setLat] = useState(""); // coordenadas opcionales de la propuesta
  const [lng, setLng] = useState("");
  const [enlaceVirtual, setEnlaceVirtual] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");

  // Verificar estado del docente (si está validado)
  const usuarioStr = localStorage.getItem("usuario");
  const usuario = usuarioStr ? JSON.parse(usuarioStr) : {};
  const validado = usuario.validado !== false; // por defecto true si no existe campo

  const cargarDatosDocente = async () => {
    try {
      setCargando(true);
      const [dataClases, dataEstadisticas, dataCursos] = await Promise.all([
        obtenerMisClases(),
        obtenerEstadisticasDocente().catch(() => null),
        obtenerCursos().catch(() => [])
      ]);
      setClases(dataClases);
      setEstadisticas(dataEstadisticas);
      setCursos(dataCursos || []);
      if (dataCursos && dataCursos.length > 0) {
        setCursoId(dataCursos[0].id);
      }
    } catch (err) {
      setError(err.message || "No se pudieron obtener tus datos de docente");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatosDocente();
  }, []);

  const verEstudiantes = async (clase) => {
    setClaseSeleccionada(clase);
    setCargandoEstudiantes(true);
    try {
      const data = await obtenerEstudiantesClase(clase.id);
      setEstudiantes(data);
    } catch (err) {
      alert(err.message || "No se pudieron cargar los estudiantes matriculados");
      setEstudiantes([]);
    } finally {
      setCargandoEstudiantes(false);
    }
  };

  const handleProponerClase = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        curso_id: cursoId,
        docente_id: usuario.id, // el docente crea la clase para si mismo
        modalidad,
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
        cupo_maximo: Number(cupos),
        precio: Number(precio),
        ...(lugar ? { lugar } : {}),
        ...(lat !== "" && !isNaN(Number(lat)) ? { lat: Number(lat) } : {}),
        ...(lng !== "" && !isNaN(Number(lng)) ? { lng: Number(lng) } : {}),
        ...(enlaceVirtual ? { enlace_virtual: enlaceVirtual } : {})
      };
      await crearClase(payload);
      setModalProponerOpen(false);
      setMensajeExito("Clase enviada al administrador para su aprobación.");
      setTimeout(() => setMensajeExito(""), 5000);
      cargarDatosDocente();
    } catch (err) {
      alert(err.message || "No se pudo proponer la clase");
    }
  };

  return (
    <AppShell titulo="Panel Docente">
      {mensajeExito && (
        <div className="success-banner" style={{ marginBottom: "20px" }}>
          {mensajeExito}
        </div>
      )}

      {!validado && (
        <div style={{
          background: "var(--warning-bg)",
          border: "1px solid var(--warning)",
          color: "var(--warning)",
          padding: "16px",
          borderRadius: "var(--radius)",
          marginBottom: "24px",
          display: "flex",
          alignItems: "center",
          gap: "12px"
        }}>
          <div>
            <strong>Cuenta Pendiente de Validación</strong>
            <p style={{ margin: "4px 0 0 0", fontSize: "14px" }}>
              Tu cuenta de docente se encuentra pendiente de validación por parte del Administrador. Podrás impartir clases y crear nuevos horarios una vez que sea aprobada.
            </p>
          </div>
        </div>
      )}

      {/* Tarjetas de Estadísticas Docente */}
      {estadisticas && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", marginBottom: "30px" }}>
          <div style={{ background: "white", padding: "20px", borderRadius: "14px", border: "1px solid var(--border-color)", boxShadow: "var(--shadow)" }}>
            <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "600", display: "block", marginBottom: "6px" }}>Mis Clases</span>
            <h3 style={{ margin: 0, fontSize: "24px", color: "var(--text-main)" }}>{estadisticas.clases}</h3>
          </div>
          <div style={{ background: "white", padding: "20px", borderRadius: "14px", border: "1px solid var(--border-color)", boxShadow: "var(--shadow)" }}>
            <span style={{ fontSize: "12px", color: "var(--success)", fontWeight: "600", display: "block", marginBottom: "6px" }}>Publicadas</span>
            <h3 style={{ margin: 0, fontSize: "24px", color: "var(--success)" }}>{estadisticas.publicadas}</h3>
          </div>
          <div style={{ background: "white", padding: "20px", borderRadius: "14px", border: "1px solid var(--border-color)", boxShadow: "var(--shadow)" }}>
            <span style={{ fontSize: "12px", color: "var(--warning)", fontWeight: "600", display: "block", marginBottom: "6px" }}>Pendientes</span>
            <h3 style={{ margin: 0, fontSize: "24px", color: "var(--warning)" }}>{estadisticas.pendientes}</h3>
          </div>
          <div style={{ background: "white", padding: "20px", borderRadius: "14px", border: "1px solid var(--border-color)", boxShadow: "var(--shadow)" }}>
            <span style={{ fontSize: "12px", color: "var(--primary)", fontWeight: "600", display: "block", marginBottom: "6px" }}>Estudiantes</span>
            <h3 style={{ margin: 0, fontSize: "24px", color: "var(--primary)" }}>{estadisticas.estudiantes}</h3>
          </div>
          <div style={{ background: "white", padding: "20px", borderRadius: "14px", border: "1px solid var(--border-color)", boxShadow: "var(--shadow)" }}>
            <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "600", display: "block", marginBottom: "6px" }}>Ingresos Estimados</span>
            <h3 style={{ margin: 0, fontSize: "22px", color: "var(--text-main)" }}>S/ {Number(estadisticas.ingresos_estimados || 0).toFixed(2)}</h3>
          </div>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h3 style={{ margin: 0, fontSize: "20px", color: "var(--text-main)" }}>Tus Clases Asignadas y Propuestas</h3>
        <button
          onClick={() => setModalProponerOpen(true)}
          className="btn-primary"
          style={{ display: "flex", alignItems: "center", gap: "8px" }}
        >
          <IconoPlus size={18} /> Proponer nueva clase
        </button>
      </div>

      {cargando && <Cargando mensaje="Cargando tus clases..." />}
      {error && <ErrorView mensaje={error} onReintentar={cargarDatosDocente} />}

      {!cargando && !error && clases.length === 0 && (
        <VacioView
          titulo="No tienes clases registradas"
          descripcion="Propón una nueva clase usando el botón superior."
        />
      )}

      {!cargando && !error && clases.length > 0 && (
        <div className="catalog-grid">
          {clases.map((clase) => {
            const estadoClase = clase.estado || (clase.activo ? "publicada" : "pendiente_aprobacion");
            const esPublicada = estadoClase === "publicada";
            const esPendiente = estadoClase === "pendiente_aprobacion";

            return (
              <div key={clase.id} className="course-card">
                <div className="course-card-header">
                  <span className={`badge ${esPublicada ? "success" : esPendiente ? "warning" : "danger"}`} style={{ textTransform: "capitalize" }}>
                    {esPublicada ? "Publicada" : esPendiente ? "Pendiente de aprobación" : "Rechazada"}
                  </span>
                  <h3>{clase.curso?.nombre || "Clase Docente"}</h3>
                </div>

                <div className="course-card-body">
                  <div className="course-meta-list">
                    <div className="course-meta-item">
                      <IconoMapa size={16} />
                      <span>Modalidad: <strong style={{ textTransform: "capitalize" }}>{clase.modalidad}</strong></span>
                    </div>
                    <div className="course-meta-item">
                      <IconoCalendario size={16} />
                      <span>Inicio: <strong>{formatFechaHora(clase.fecha_inicio)}</strong></span>
                    </div>
                    <div className="course-meta-item">
                      <IconoReloj size={16} />
                      <span>Cupos Ocupados: <strong>{clase.cupo_maximo - clase.cupos_disponibles} / {clase.cupo_maximo}</strong></span>
                    </div>
                    <div className="course-meta-item">
                      <IconoDinero size={16} />
                      <span>Precio: <strong>S/ {clase.precio?.toFixed(2)}</strong></span>
                    </div>
                  </div>

                  <div className="course-footer" style={{ gap: "8px", flexDirection: "column" }}>
                    <button
                      onClick={() => verEstudiantes(clase)}
                      className="btn-primary btn-sm"
                      style={{ width: "100%" }}
                    >
                      Ver Estudiantes Matriculados
                    </button>
                    <button
                      onClick={() => setVistaMensajesClaseId(clase.id)}
                      className="btn-secondary btn-sm"
                      style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
                    >
                      <IconoMensaje size={16} /> Ver mensajes de la clase
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Estudiantes Matriculados */}
      {claseSeleccionada && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: "700px" }}>
            <div className="modal-header">
              <h3>Estudiantes Matriculados</h3>
              <button className="close-btn" onClick={() => setClaseSeleccionada(null)}>×</button>
            </div>

            <p style={{ fontSize: "14px", color: "var(--text-muted)", margin: "0 0 16px 0" }}>
              Clase: <strong>{claseSeleccionada.curso?.nombre}</strong>
            </p>

            {cargandoEstudiantes && <Cargando mensaje="Cargando listado de estudiantes..." />}

            {!cargandoEstudiantes && estudiantes.length === 0 && (
              <VacioView
                titulo="Sin estudiantes"
                descripcion="Aún no hay estudiantes matriculados en esta clase."
              />
            )}

            {!cargandoEstudiantes && estudiantes.length > 0 && (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Estudiante</th>
                      <th>Correo</th>
                      <th>Fecha Matrícula</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {estudiantes.map((est) => (
                      <tr key={est.id}>
                        <td><strong>{est.estudiante?.nombres} {est.estudiante?.apellidos}</strong></td>
                        <td>{est.estudiante?.correo}</td>
                        <td>{est.fecha_matricula?.substring(0, 10)}</td>
                        <td>
                          <span className={`badge ${est.estado === "activa" ? "success" : "danger"}`}>
                            {est.estado.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div style={{ marginTop: "20px", textAlign: "right" }}>
              <button onClick={() => setClaseSeleccionada(null)} className="btn-secondary">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Mensajes de Clase */}
      {vistaMensajesClaseId && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: "750px", width: "100%" }}>
            <div className="modal-header">
              <h3>Mensajes de la Clase</h3>
              <button className="close-btn" onClick={() => setVistaMensajesClaseId(null)}>×</button>
            </div>
            <SeccionMensajes claseId={vistaMensajesClaseId} puedeEscribir={true} />
            <div style={{ marginTop: "20px", textAlign: "right" }}>
              <button onClick={() => setVistaMensajesClaseId(null)} className="btn-secondary">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Proponer Nueva Clase */}
      {modalProponerOpen && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: "600px" }}>
            <div className="modal-header">
              <h3>Proponer Nueva Clase</h3>
              <button className="close-btn" onClick={() => setModalProponerOpen(false)}>×</button>
            </div>

            <form onSubmit={handleProponerClase}>
              <div className="form-group">
                <label>Curso</label>
                <select value={cursoId} onChange={(e) => setCursoId(e.target.value)} required>
                  {cursos.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Modalidad</label>
                <select value={modalidad} onChange={(e) => setModalidad(e.target.value)}>
                  <option value="presencial">Presencial</option>
                  <option value="virtual">Virtual</option>
                  <option value="hibrida">Híbrida</option>
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label>Fecha y Hora Inicio</label>
                  <input type="datetime-local" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Fecha y Hora Fin</label>
                  <input type="datetime-local" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} required />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label>Cupos Máximos</label>
                  <input type="number" min="1" value={cupos} onChange={(e) => setCupos(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Precio (S/)</label>
                  <input type="number" min="0" step="0.1" value={precio} onChange={(e) => setPrecio(e.target.value)} required />
                </div>
              </div>

              {modalidad !== "virtual" && (
                <div className="form-group">
                  <label>Lugar</label>
                  <input type="text" placeholder="Ej. Campus Principal - Aula 302" value={lugar} onChange={(e) => setLugar(e.target.value)} />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "10px" }}>
                    <div>
                      <label style={{ fontSize: "12px" }}>Latitud (opcional)</label>
                      <input type="number" step="any" placeholder="-13.5266" value={lat} onChange={(e) => setLat(e.target.value)} />
                    </div>
                    <div>
                      <label style={{ fontSize: "12px" }}>Longitud (opcional)</label>
                      <input type="number" step="any" placeholder="-71.9557" value={lng} onChange={(e) => setLng(e.target.value)} />
                    </div>
                  </div>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: "8px 0 0 0" }}>
                    Copia las coordenadas desde Google Maps (clic derecho sobre el lugar). Con ellas el estudiante verá el mapa en el detalle.
                  </p>
                </div>
              )}

              {modalidad === "virtual" && (
                <div className="form-group">
                  <label>Enlace Virtual (Zoom / Meet)</label>
                  <input type="text" placeholder="https://meet.google.com/..." value={enlaceVirtual} onChange={(e) => setEnlaceVirtual(e.target.value)} />
                </div>
              )}

              <div style={{ display: "flex", gap: "10px", marginTop: "24px" }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setModalProponerOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  Enviar propuesta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
