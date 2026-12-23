import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { obtenerClases, obtenerCategorias, matricularse, crearPreferenciaPago, registrarPagoManual } from "../services/api";
import AppShell from "../components/AppShell";
import { Cargando, ErrorView, VacioView, Estrellas } from "../components/estados";
import { IconoCalendario, IconoReloj, IconoMapa, IconoUsuario } from "../components/icons";
import ModalPago from "../components/ModalPago";
import { formatRangoFechas } from "../utils/fechas";

export default function EstudianteCatalogo() {
  const navigate = useNavigate();
  const [clases, setClases] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [modalidadFiltro, setModalidadFiltro] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");

  // Modal pago
  const [claseSeleccionada, setClaseSeleccionada] = useState(null);
  const [matriculaPendienteId, setMatriculaPendienteId] = useState(null);
  const [referenciaPago, setReferenciaPago] = useState("");
  const [modalPagoOpen, setModalPagoOpen] = useState(false);
  const [metodoPago, setMetodoPago] = useState("tarjeta");
  const [procesandoPago, setProcesandoPago] = useState(false);
  const [mensajeExito, setMensajeExito] = useState("");

  const cargarDatos = async () => {
    try {
      const [dataClases, dataCats] = await Promise.all([
        obtenerClases(),
        obtenerCategorias().catch(() => [])
      ]);
      setClases(dataClases);
      setCategorias(dataCats || []);
    } catch (err) {
      setError(err.message || "No se pudieron cargar las clases");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleMatricularClick = (e, clase) => {
    e.stopPropagation(); // Evita navegar al detalle
    setClaseSeleccionada(clase);
    ejecutarMatricula(clase);
  };

  const ejecutarMatricula = async (clase) => {
    try {
      const matricula = await matricularse(clase.id);
      if (matricula.estado === "pendiente_pago") {
        setMatriculaPendienteId(matricula.id);
        setModalPagoOpen(true);
      } else {
        setMensajeExito("¡Matrícula realizada con éxito! Revisa 'Mis Matrículas'.");
        setTimeout(() => setMensajeExito(""), 4000);
        setClaseSeleccionada(null);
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
      setClaseSeleccionada(null);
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

  const clasesFiltradas = clases
    .filter((c) => {
      const textoMatch = busqueda.toLowerCase();
      const matchBusqueda =
        c.curso?.nombre?.toLowerCase().includes(textoMatch) ||
        c.curso?.descripcion?.toLowerCase().includes(textoMatch) ||
        c.docente?.nombres?.toLowerCase().includes(textoMatch) ||
        c.docente?.apellidos?.toLowerCase().includes(textoMatch) ||
        c.lugar?.toLowerCase().includes(textoMatch);
      const matchModalidad = modalidadFiltro ? c.modalidad === modalidadFiltro : true;
      const matchCategoria = categoriaFiltro ? String(c.curso?.categoria?.id) === String(categoriaFiltro) : true;
      return matchBusqueda && matchModalidad && matchCategoria;
    })
    // las mejor valoradas primero para que las valoraciones sean visibles
    .sort((a, b) => {
      const rating = (b.promedio_resenas || 0) - (a.promedio_resenas || 0);
      if (rating !== 0) return rating;
      return new Date(a.fecha_inicio) - new Date(b.fecha_inicio);
    });

  return (
    <AppShell titulo="Catálogo de Clases">
      {mensajeExito && (
        <div className="success-banner" style={{ marginBottom: "20px" }}>
          {mensajeExito}
        </div>
      )}

      {/* Chips horizontales de Categorías */}
      <div style={{ display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "12px", marginBottom: "20px" }}>
        <button
          onClick={() => setCategoriaFiltro("")}
          style={{
            padding: "8px 18px",
            borderRadius: "20px",
            border: "1px solid var(--border-color)",
            background: categoriaFiltro === "" ? "var(--primary)" : "white",
            color: categoriaFiltro === "" ? "white" : "var(--text-main)",
            fontWeight: "600",
            fontSize: "13px",
            cursor: "pointer",
            flexShrink: 0,
            transition: "all 0.2s"
          }}
        >
          Todas
        </button>
        {categorias.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategoriaFiltro(cat.id)}
            style={{
              padding: "8px 18px",
              borderRadius: "20px",
              border: "1px solid var(--border-color)",
              background: String(categoriaFiltro) === String(cat.id) ? "var(--primary)" : "white",
              color: String(categoriaFiltro) === String(cat.id) ? "white" : "var(--text-main)",
              fontWeight: "600",
              fontSize: "13px",
              cursor: "pointer",
              flexShrink: 0,
              transition: "all 0.2s"
            }}
          >
            {cat.nombre}
          </button>
        ))}
      </div>

      {/* Filtros */}
      <div className="filters-bar">
        <div className="input-with-icon" style={{ flex: 1, minWidth: "260px" }}>
          <input
            type="text"
            className="search-input"
            placeholder="Buscar por curso, docente o lugar..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={modalidadFiltro}
          onChange={(e) => setModalidadFiltro(e.target.value)}
        >
          <option value="">Todas las modalidades</option>
          <option value="presencial">Presencial</option>
          <option value="virtual">Virtual</option>
          <option value="hibrida">Híbrida</option>
        </select>
      </div>

      {!cargando && !error && (
        <p style={{ fontSize: "14px", color: "var(--text-muted)", marginBottom: "20px", fontWeight: "600" }}>
          {clasesFiltradas.length} {clasesFiltradas.length === 1 ? "clase disponible" : "clases disponibles"}
        </p>
      )}

      {cargando && <Cargando mensaje="Cargando catálogo de clases..." />}
      {error && <ErrorView mensaje={error} onReintentar={cargarDatos} />}

      {!cargando && !error && clasesFiltradas.length === 0 && (
        <VacioView
          titulo="No se encontraron clases"
          descripcion="Prueba ajustando los filtros de búsqueda, modalidad o categoría."
        />
      )}

      {!cargando && !error && clasesFiltradas.length > 0 && (
        <div className="catalog-grid">
          {clasesFiltradas.map((clase) => {
            const sinCupos = clase.cupos_disponibles <= 0;
            const pocosCupos = clase.cupos_disponibles > 0 && clase.cupos_disponibles <= 5;

            return (
              <div
                key={clase.id}
                className="course-card"
                onClick={() => navigate(`/clase/${clase.id}`)}
                style={{ cursor: "pointer" }}
              >
                <div className="course-card-header">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="course-category-badge">
                      {clase.curso?.categoria?.nombre || "General"}
                    </span>
                    <span style={{ fontSize: "11px", fontWeight: "800", background: "rgba(0,0,0,0.2)", padding: "3px 8px", borderRadius: "12px", textTransform: "capitalize" }}>
                      {clase.modalidad}
                    </span>
                  </div>
                  {clase.curso?.imagen_url ? (
                    <div style={{ width: "100%", height: "150px", marginTop: "12px", borderRadius: "10px", overflow: "hidden", background: "#f1f5f9" }}>
                      <img src={clase.curso.imagen_url} alt={clase.curso.nombre} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  ) : null}
                  <h3>{clase.curso?.nombre || "Clase sin nombre"}</h3>
                </div>

                <div className="course-card-body">
                  <div className="course-meta-list">
                    <div className="course-meta-item">
                      <IconoUsuario size={16} />
                      <span>Docente: <strong>{clase.docente ? `${clase.docente.nombres} ${clase.docente.apellidos}` : "Por asignar"}</strong></span>
                    </div>
                    <div className="course-meta-item">
                      <IconoMapa size={16} />
                      <span>Lugar: <strong>{clase.lugar || (clase.modalidad === "virtual" ? "Virtual" : "Presencial")}</strong></span>
                    </div>
                    <div className="course-meta-item">
                      <IconoCalendario size={16} />
                      <span>Fechas: <strong>{formatRangoFechas(clase.fecha_inicio, clase.fecha_fin)}</strong></span>
                    </div>
                    <div className="course-meta-item" style={{ justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <IconoReloj size={16} />
                        <span>Cupos:</span>
                      </div>
                      <span className={`badge ${sinCupos ? "danger" : pocosCupos ? "warning" : "success"}`}>
                        {sinCupos ? "Agotado" : pocosCupos ? `Últimos ${clase.cupos_disponibles} cupos` : `${clase.cupos_disponibles} cupos`}
                      </span>
                    </div>
                  </div>

                  {/* Rating y Precio */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Estrellas puntuacion={clase.promedio_resenas || 0} size={14} />
                      {clase.total_resenas > 0 && (
                        <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>
                          ({clase.total_resenas})
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="course-footer">
                    <div className="course-price">
                      {clase.precio > 0 ? `S/ ${clase.precio.toFixed(2)}` : "Gratis"}
                    </div>
                    <button
                      onClick={(e) => handleMatricularClick(e, clase)}
                      className="btn-primary btn-sm"
                      disabled={sinCupos}
                      style={{ opacity: sinCupos ? 0.5 : 1 }}
                    >
                      Matricularme
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Pago Compartido */}
      <ModalPago
        modalPagoOpen={modalPagoOpen}
        claseSeleccionada={claseSeleccionada}
        matriculaPendienteId={matriculaPendienteId}
        metodoPago={metodoPago}
        setMetodoPago={setMetodoPago}
        referenciaPago={referenciaPago}
        setReferenciaPago={setReferenciaPago}
        procesandoPago={procesandoPago}
        onClose={() => { setModalPagoOpen(false); setReferenciaPago(""); }}
        onConfirmar={confirmarPago}
      />
    </AppShell>
  );
}
