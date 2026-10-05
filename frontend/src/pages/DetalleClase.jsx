import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  obtenerClaseDetalle,
  obtenerResenasClase,
  obtenerCursos,
  matricularse,
  crearPreferenciaPago,
  registrarPagoManual
} from "../services/api";
import AppShell from "../components/AppShell";
import { Cargando, ErrorView, VacioView, Estrellas } from "../components/estados";
import {
  IconoCalendario,
  IconoReloj,
  IconoMapa,
  IconoUsuario,
  IconoFlechaIzquierda
} from "../components/icons";
import MapaUbicacion from "../components/MapaUbicacion";
import ModalPago from "../components/ModalPago";
import SeccionMensajes from "../components/SeccionMensajes";
import { formatRangoFechas } from "../utils/fechas";

export default function DetalleClase() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [clase, setClase] = useState(null);
  const [resenas, setResenas] = useState([]);
  const [cursoImagenUrl, setCursoImagenUrl] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");

  // Modal pago
  const [modalPagoOpen, setModalPagoOpen] = useState(false);
  const [matriculaPendienteId, setMatriculaPendienteId] = useState(null);
  const [metodoPago, setMetodoPago] = useState("tarjeta");
  const [referenciaPago, setReferenciaPago] = useState("");
  const [procesandoPago, setProcesandoPago] = useState(false);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const [dataClase, dataResenas, dataCursos] = await Promise.all([
        obtenerClaseDetalle(id),
        obtenerResenasClase(id).catch(() => []),
        obtenerCursos().catch(() => [])
      ]);
      setClase(dataClase);
      setResenas(dataResenas || []);
      if (dataClase && dataClase.curso) {
        const found = dataCursos.find((c) => c.id === dataClase.curso.id || c.nombre === dataClase.curso.nombre);
        if (found && found.imagen_url) {
          setCursoImagenUrl(found.imagen_url);
        } else if (dataClase.curso.imagen_url) {
          setCursoImagenUrl(dataClase.curso.imagen_url);
        }
      }
    } catch (err) {
      setError(err.message || "No se pudo cargar el detalle de la clase");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [id]);

  const handleMatricular = async () => {
    if (!clase) return;
    try {
      const matricula = await matricularse(clase.id);
      if (matricula.estado === "pendiente_pago") {
        setMatriculaPendienteId(matricula.id);
        setModalPagoOpen(true);
      } else {
        setMensajeExito("¡Matrícula realizada con éxito! Ya estás inscrito.");
        setTimeout(() => setMensajeExito(""), 4000);
        cargarDatos();
      }
    } catch (err) {
      alert(err.message || "Error al matricularse");
    }
  };

  const confirmarPago = async () => {
    if (!matriculaPendienteId) return;
    setProcesandoPago(true);
    try {
      if (metodoPago === "tarjeta") {
        const preferencia = await crearPreferenciaPago(matriculaPendienteId);
        window.open(preferencia.init_point, "_blank", "noopener");
        setMensajeExito("Se abrió el checkout de MercadoPago. Tu matrícula quedará activa cuando se confirme el pago.");
      } else {
        if (!referenciaPago.trim()) {
          alert("Ingresa el código de operación de tu pago con Yape o Plin");
          setProcesandoPago(false);
          return;
        }
        await registrarPagoManual(matriculaPendienteId, referenciaPago.trim(), metodoPago);
        setMensajeExito("Comprobante registrado. Un administrador lo aprobará y tu matrícula quedará activa.");
      }
      setModalPagoOpen(false);
      setMatriculaPendienteId(null);
      setReferenciaPago("");
      cargarDatos();
      setTimeout(() => setMensajeExito(""), 6000);
    } catch (err) {
      alert(err.message || "Error al procesar el pago");
    } finally {
      setProcesandoPago(false);
    }
  };

  if (cargando) {
    return (
      <AppShell titulo="Detalle de Capacitación">
        <Cargando mensaje="Cargando información de la clase..." />
      </AppShell>
    );
  }

  if (error || !clase) {
    return (
      <AppShell titulo="Detalle de Capacitación">
        <ErrorView mensaje={error || "Clase no encontrada"} onReintentar={cargarDatos} />
      </AppShell>
    );
  }

  const esFinalizada = new Date(clase.fecha_fin) < new Date();
  const sinCupos = clase.cupos_disponibles <= 0;

  return (
    <AppShell titulo={clase.curso?.nombre || "Detalle de Clase"}>
      <div style={{ maxWidth: "1000px", margin: "0 auto", paddingBottom: "100px" }}>
        {mensajeExito && (
          <div className="success-banner" style={{ marginBottom: "20px" }}>
            {mensajeExito}
          </div>
        )}

        {/* Volver arriba */}
        <button
          onClick={() => navigate(-1)}
          className="btn-secondary"
          style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "24px", padding: "8px 16px" }}
        >
          <IconoFlechaIzquierda size={16} /> Volver al catálogo
        </button>

        {/* Cabecera Chips y Título */}
        <div style={{ background: "white", borderRadius: "var(--radius)", padding: "30px", boxShadow: "var(--shadow)", border: "1px solid var(--border-color)", marginBottom: "24px" }}>
          {cursoImagenUrl && (
            <div style={{ width: "100%", height: "240px", borderRadius: "16px", overflow: "hidden", marginBottom: "20px", background: "#F7F5FB" }}>
              <img src={cursoImagenUrl} alt={clase.curso?.nombre} style={{ width: "100%", height: "100%", objectFit: "contain", background: "#F7F5FB" }} />
            </div>
          )}

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "16px" }}>
            <span className="badge info" style={{ padding: "6px 14px", fontSize: "12px", borderRadius: "20px" }}>
              {clase.curso?.categoria?.nombre || "Capacitación"}
            </span>
            <span className="badge" style={{ background: "var(--bg-color)", color: "var(--text-main)", padding: "6px 14px", fontSize: "12px", borderRadius: "20px", textTransform: "capitalize" }}>
              {clase.modalidad}
            </span>
          </div>

          <h1 style={{ fontSize: "28px", fontWeight: "800", color: "var(--text-main)", margin: "0 0 12px 0", lineHeight: "1.2" }}>
            {clase.curso?.nombre}
          </h1>

          {clase.curso?.descripcion && (
            <p style={{ color: "var(--text-muted)", fontSize: "15px", lineHeight: "1.6", margin: "0 0 20px 0" }}>
              {clase.curso.descripcion}
            </p>
          )}

          {/* Rating */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Estrellas puntuacion={clase.promedio_resenas || 0} size={18} />
            <span style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-main)" }}>
              {clase.promedio_resenas ? clase.promedio_resenas.toFixed(1) : "0.0"}
            </span>
            <span style={{ fontSize: "14px", color: "var(--text-muted)" }}>
              ({clase.total_resenas || 0} {clase.total_resenas === 1 ? "valoración" : "valoraciones"})
            </span>
          </div>
        </div>

        {/* Sección de Mensajes de la Clase */}
        <SeccionMensajes claseId={clase.id} puedeEscribir={true} />

        {/* Grid de Información y Mapa */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "30px" }}>
          {/* Tarjeta de Información */}
          <div style={{ background: "white", borderRadius: "var(--radius)", padding: "24px", boxShadow: "var(--shadow)", border: "1px solid var(--border-color)", display: "flex", flexDirection: "column", gap: "16px" }}>
            <h3 style={{ margin: "0 0 8px 0", fontSize: "18px", color: "var(--text-main)", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
              Información de la Clase
            </h3>

            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "var(--primary-light)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <IconoCalendario size={18} />
              </div>
              <div>
                <span style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>Fechas</span>
                <span style={{ fontSize: "14px", color: "var(--text-main)", fontWeight: "600" }}>{formatRangoFechas(clase.fecha_inicio, clase.fecha_fin)}</span>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "var(--primary-light)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <IconoReloj size={18} />
              </div>
              <div>
                <span style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>Cupos Disponibles</span>
                <span style={{ fontSize: "14px", color: sinCupos ? "var(--danger)" : "var(--success)", fontWeight: "700" }}>
                  {sinCupos ? "Agotado" : `${clase.cupos_disponibles} de ${clase.cupo_maximo} disponibles`}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "var(--primary-light)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <IconoUsuario size={18} />
              </div>
              <div>
                <span style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>Capacitador / Docente</span>
                <span style={{ fontSize: "14px", color: "var(--text-main)", fontWeight: "600" }}>
                  {clase.docente ? `${clase.docente.nombres} ${clase.docente.apellidos}` : "Por asignar"}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "var(--primary-light)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <IconoMapa size={18} />
              </div>
              <div>
                <span style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>Lugar / Modalidad</span>
                <span style={{ fontSize: "14px", color: "var(--text-main)", fontWeight: "600" }}>
                  {clase.lugar || (clase.modalidad === "virtual" ? "100% Virtual" : "Presencial")}
                </span>
              </div>
            </div>
          </div>

          {/* Mapa / Enlace Virtual */}
          <div style={{ background: "white", borderRadius: "var(--radius)", padding: "24px", boxShadow: "var(--shadow)", border: "1px solid var(--border-color)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div>
              <h3 style={{ margin: "0 0 16px 0", fontSize: "18px", color: "var(--text-main)" }}>
                {clase.lat && clase.lng ? "Ubicación del evento" : "Acceso Virtual"}
              </h3>

              {clase.lat && clase.lng ? (
                <div>
                  <MapaUbicacion lat={clase.lat} lng={clase.lng} lugar={clase.lugar} />
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${clase.lat},${clase.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                    style={{ display: "block", textAlign: "center", marginTop: "14px", textDecoration: "none" }}
                  >
                    Cómo llegar (Abrir Google Maps)
                  </a>
                </div>
              ) : clase.enlace_virtual ? (
                <div style={{ background: "var(--bg-color)", padding: "20px", borderRadius: "12px", textAlign: "center" }}>
                  <p style={{ margin: "0 0 12px 0", fontSize: "14px", color: "var(--text-muted)" }}>Esta capacitación se imparte de forma virtual.</p>
                  <a
                    href={clase.enlace_virtual}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                    style={{ display: "inline-block", textDecoration: "none", padding: "10px 20px" }}
                  >
                    Unirse con el enlace de la clase
                  </a>
                </div>
              ) : (
                <div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)", background: "var(--bg-color)", borderRadius: "12px" }}>
                  Ubicación presencial sin coordenadas registradas.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Reseñas */}
        <div style={{ background: "white", borderRadius: "var(--radius)", padding: "30px", boxShadow: "var(--shadow)", border: "1px solid var(--border-color)" }}>
          <h3 style={{ margin: "0 0 20px 0", fontSize: "20px", color: "var(--text-main)" }}>
            Valoraciones ({resenas.length})
          </h3>

          {resenas.length === 0 ? (
            <VacioView
              titulo="Aún sin valoraciones"
              descripcion="Esta clase todavía no cuenta con reseñas de estudiantes inscritos."
            />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {resenas.map((r, idx) => (
                <div key={r.resena_id || idx} style={{ padding: "16px", background: "var(--bg-color)", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <strong style={{ fontSize: "14px", color: "var(--text-main)" }}>{r.estudiante || "Estudiante"}</strong>
                    <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>{r.creado_en ? new Date(r.creado_en).toLocaleDateString() : ""}</span>
                  </div>
                  <div style={{ marginBottom: "8px" }}>
                    <Estrellas puntuacion={r.puntuacion} size={14} />
                  </div>
                  <p style={{ margin: 0, fontSize: "14px", color: "var(--text-main)" }}>{r.comentario}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Barra de Inscripción Fija Abajo */}
        <div style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: "white",
          borderTop: "1px solid var(--border-color)",
          padding: "16px 40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 -4px 20px rgba(0,0,0,0.08)",
          zIndex: 999
        }}>
          <div>
            <span style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>Precio de la capacitación</span>
            <span style={{ fontSize: "24px", fontWeight: "800", color: "var(--primary)" }}>
              {clase.precio > 0 ? `S/ ${clase.precio.toFixed(2)}` : "Gratis"}
            </span>
          </div>

          <div>
            {esFinalizada ? (
              <button disabled className="btn-secondary" style={{ opacity: 0.7, cursor: "not-allowed", padding: "14px 28px", fontSize: "15px" }}>
                Capacitación finalizada
              </button>
            ) : sinCupos ? (
              <button disabled className="btn-secondary" style={{ opacity: 0.7, cursor: "not-allowed", padding: "14px 28px", fontSize: "15px", color: "var(--danger)" }}>
                Sin cupos disponibles
              </button>
            ) : (
              <button
                onClick={handleMatricular}
                className="btn-primary"
                style={{ padding: "14px 32px", fontSize: "16px", borderRadius: "12px", fontWeight: "700" }}
              >
                {clase.precio > 0 ? `Inscribirme · S/ ${clase.precio.toFixed(2)}` : "Inscribirme gratis"}
              </button>
            )}
          </div>
        </div>

        {/* Modal de Pago Compartido */}
        <ModalPago
          modalPagoOpen={modalPagoOpen}
          claseSeleccionada={clase}
          matriculaPendienteId={matriculaPendienteId}
          metodoPago={metodoPago}
          setMetodoPago={setMetodoPago}
          referenciaPago={referenciaPago}
          setReferenciaPago={setReferenciaPago}
          procesandoPago={procesandoPago}
          onClose={() => { setModalPagoOpen(false); setReferenciaPago(""); }}
          onConfirmar={confirmarPago}
        />
      </div>
    </AppShell>
  );
}
