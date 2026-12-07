import React, { useState, useEffect, useCallback } from "react";
import {
  obtenerAdminEstadisticas,
  obtenerCursos,
  crearCurso,
  actualizarCurso,
  cambiarEstadoCurso,
  obtenerCategorias,
  crearCategoria,
  actualizarCategoria,
  cambiarEstadoCategoria,
  obtenerClases,
  crearClase,
  cambiarEstadoClase,
  aprobarClase,
  obtenerUsuarios,
  cambiarEstadoUsuario,
  obtenerAdminMatriculas,
  cambiarEstadoMatriculaAdmin,
  obtenerPagosAdmin,
  cambiarEstadoPago
} from "../services/api";
import AppShell from "../components/AppShell";
import { Cargando, ErrorView, VacioView } from "../components/estados";
import { IconoGrafica, IconoCurso, IconoCategorias, IconoClase, IconoUsuario, IconoMatricula, IconoDinero, IconoCheckCirculo } from "../components/icons";

export default function AdministradorPanel() {
  const [tab, setTab] = useState("estadisticas");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Data states
  const [estadisticas, setEstadisticas] = useState({});
  const [cursos, setCursos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [clases, setClases] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [pagos, setPagos] = useState([]);

  // Modals & Forms
  const [modalCursoOpen, setModalCursoOpen] = useState(false);
  const [cursoEditando, setCursoEditando] = useState(null);
  const [nombreCurso, setNombreCurso] = useState("");
  const [descCurso, setDescCurso] = useState("");
  const [modalidadCurso, setModalidadCurso] = useState("virtual");
  const [capacidadCurso, setCapacidadCurso] = useState(30);
  const [categoriaIdCurso, setCategoriaIdCurso] = useState("");

  const [modalCatOpen, setModalCatOpen] = useState(false);
  const [catEditando, setCatEditando] = useState(null);
  const [nombreCat, setNombreCat] = useState("");
  const [descCat, setDescCat] = useState("");

  const [modalClaseOpen, setModalClaseOpen] = useState(false);
  const [cursoIdClase, setCursoIdClase] = useState("");
  const [docenteIdClase, setDocenteIdClase] = useState("");
  const [modalidadClase, setModalidadClase] = useState("presencial");
  const [fechaInicioClase, setFechaInicioClase] = useState("");
  const [fechaFinClase, setFechaFinClase] = useState("");
  const [cupoClase, setCupoClase] = useState(25);
  const [precioClase, setPrecioClase] = useState(0);
  const [lugarClase, setLugarClase] = useState("");
  const [latClase, setLatClase] = useState("");
  const [lngClase, setLngClase] = useState("");
  const [enlaceClase, setEnlaceClase] = useState("");

  const cargarDatosTab = useCallback(async () => {
    try {
      if (tab === "estadisticas") {
        const data = await obtenerAdminEstadisticas();
        setEstadisticas(data);
      } else if (tab === "cursos") {
        const [cData, catData] = await Promise.all([obtenerCursos(), obtenerCategorias()]);
        setCursos(cData);
        setCategorias(catData);
      } else if (tab === "categorias") {
        const data = await obtenerCategorias();
        setCategorias(data);
      } else if (tab === "clases") {
        const [clData, cuData, usData] = await Promise.all([obtenerClases(), obtenerCursos(), obtenerUsuarios()]);
        setClases(clData);
        setCursos(cuData);
        setUsuarios(usData);
      } else if (tab === "usuarios") {
        const data = await obtenerUsuarios();
        setUsuarios(data);
      } else if (tab === "matriculas") {
        const data = await obtenerAdminMatriculas();
        setMatriculas(data);
      } else if (tab === "pagos") {
        const data = await obtenerPagosAdmin();
        setPagos(data);
      } else if (tab === "aprobaciones") {
        const [clData, cuData] = await Promise.all([obtenerClases(), obtenerCursos()]);
        setClases(clData);
        setCursos(cuData);
      }
    } catch (err) {
      setError(err.message || "Error al cargar datos del panel");
    } finally {
      setCargando(false);
    }
  }, [tab]);

  useEffect(() => {
    cargarDatosTab();
  }, [cargarDatosTab]);

  const cambiarTab = (t) => {
    setTab(t);
    setCargando(true);
  };

  // Acciones Cursos
  const handleGuardarCurso = async (e) => {
    e.preventDefault();
    try {
      const datos = {
        nombre: nombreCurso,
        descripcion: descCurso,
        modalidad: modalidadCurso,
        capacidad: Number(capacidadCurso),
        ...(categoriaIdCurso ? { categoria_id: Number(categoriaIdCurso) } : {})
      };
      if (cursoEditando) {
        await actualizarCurso(cursoEditando.id, datos);
      } else {
        await crearCurso(datos);
      }
      setModalCursoOpen(false);
      setCursoEditando(null);
      setNombreCurso("");
      setDescCurso("");
      setModalidadCurso("virtual");
      setCapacidadCurso(30);
      setCategoriaIdCurso("");
      cargarDatosTab();
    } catch (err) {
      alert(err.message || "Error al guardar curso");
    }
  };

  const abrirModalCurso = (curso = null) => {
    if (curso) {
      setCursoEditando(curso);
      setNombreCurso(curso.nombre);
      setDescCurso(curso.descripcion || "");
      setModalidadCurso(curso.modalidad || "virtual");
      setCapacidadCurso(curso.capacidad || 30);
      setCategoriaIdCurso(curso.categoria?.id || curso.categoria_id || "");
    } else {
      setCursoEditando(null);
      setNombreCurso("");
      setDescCurso("");
      setModalidadCurso("virtual");
      setCapacidadCurso(30);
      setCategoriaIdCurso(categorias[0]?.id || "");
    }
    setModalCursoOpen(true);
  };

  const handleToggleCurso = async (id, activo) => {
    try {
      await cambiarEstadoCurso(id, !activo);
      cargarDatosTab();
    } catch (err) {
      alert(err.message || "Error al cambiar estado");
    }
  };

  // Acciones Categorías
  const handleGuardarCategoria = async (e) => {
    e.preventDefault();
    try {
      if (catEditando) {
        await actualizarCategoria(catEditando.id, { nombre: nombreCat, descripcion: descCat });
      } else {
        await crearCategoria({ nombre: nombreCat, descripcion: descCat });
      }
      setModalCatOpen(false);
      setCatEditando(null);
      setNombreCat("");
      setDescCat("");
      cargarDatosTab();
    } catch (err) {
      alert(err.message || "Error al guardar categoría");
    }
  };

  const abrirModalCat = (cat = null) => {
    if (cat) {
      setCatEditando(cat);
      setNombreCat(cat.nombre);
      setDescCat(cat.descripcion || "");
    } else {
      setCatEditando(null);
      setNombreCat("");
      setDescCat("");
    }
    setModalCatOpen(true);
  };

  const handleToggleCat = async (id, activo) => {
    try {
      await cambiarEstadoCategoria(id, !activo);
      cargarDatosTab();
    } catch (err) {
      alert(err.message || "Error al cambiar estado");
    }
  };

  // Acciones Clases
  const handleGuardarClase = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        curso_id: cursoIdClase,
        docente_id: docenteIdClase,
        modalidad: modalidadClase,
        fecha_inicio: fechaInicioClase,
        fecha_fin: fechaFinClase,
        cupo_maximo: cupoClase,
        precio: precioClase,
        ...(lugarClase ? { lugar: lugarClase } : {}),
        ...(latClase !== "" && !isNaN(Number(latClase)) ? { lat: Number(latClase) } : {}),
        ...(lngClase !== "" && !isNaN(Number(lngClase)) ? { lng: Number(lngClase) } : {}),
        ...(enlaceClase ? { enlace_virtual: enlaceClase } : {})
      };
      await crearClase(payload);
      setModalClaseOpen(false);
      setLugarClase("");
      setLatClase("");
      setLngClase("");
      setEnlaceClase("");
      cargarDatosTab();
    } catch (err) {
      alert(err.message || "Error al crear clase");
    }
  };

  const handleToggleClase = async (id, activo) => {
    try {
      await cambiarEstadoClase(id, !activo);
      cargarDatosTab();
    } catch (err) {
      alert(err.message || "Error al cambiar estado");
    }
  };

  // Acciones Usuarios
  const handleToggleUsuario = async (id, activo) => {
    try {
      await cambiarEstadoUsuario(id, !activo);
      cargarDatosTab();
    } catch (err) {
      alert(err.message || "Error al cambiar estado");
    }
  };

  const handleValidarDocente = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await fetch(`http://127.0.0.1:8000/usuarios/${id}/validar`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      cargarDatosTab();
    } catch (err) {
      alert(err.message || "Error al validar docente");
    }
  };

  // Acciones Aprobación de Clases
  const handleAprobarClase = async (id, aprobar) => {
    let motivo = "";
    if (!aprobar) {
      motivo = window.prompt("Ingresa el motivo del rechazo (opcional):", "") || "";
    }
    try {
      await aprobarClase(id, aprobar, motivo);
      cargarDatosTab();
    } catch (err) {
      alert(err.message || "No se pudo procesar la aprobación de la clase");
    }
  };
  const handleEstadoMatricula = async (id, estado) => {
    try {
      await cambiarEstadoMatriculaAdmin(id, estado);
      cargarDatosTab();
    } catch (err) {
      alert(err.message || "Error al cambiar estado de matrícula");
    }
  };

  // Acciones Pagos
  const handleEstadoPago = async (id, estado) => {
    try {
      await cambiarEstadoPago(id, estado);
      cargarDatosTab();
    } catch (err) {
      alert(err.message || "Error al actualizar el estado del pago");
    }
  };

  return (
    <AppShell titulo="Panel de Administración">
      {/* Tabs de Navegación */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", flexWrap: "wrap" }}>
        {[
          { key: "estadisticas", label: "Estadísticas", icon: <IconoGrafica size={16} /> },
          { key: "cursos", label: "Cursos", icon: <IconoCurso size={16} /> },
          { key: "categorias", label: "Categorías", icon: <IconoCategorias size={16} /> },
          { key: "clases", label: "Clases", icon: <IconoClase size={16} /> },
          { key: "aprobaciones", label: "Aprobaciones", icon: <IconoCheckCirculo size={16} /> },
          { key: "usuarios", label: "Usuarios", icon: <IconoUsuario size={16} /> },
          { key: "matriculas", label: "Matrículas", icon: <IconoMatricula size={16} /> },
          { key: "pagos", label: "Pagos", icon: <IconoDinero size={16} /> }
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => cambiarTab(t.key)}
            className="btn-secondary"
            style={{
              background: tab === t.key ? "var(--primary)" : "white",
              color: tab === t.key ? "white" : "var(--text-main)",
              borderColor: tab === t.key ? "var(--primary)" : "var(--border-color)",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontWeight: "600"
            }}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {cargando && <Cargando mensaje="Cargando información del panel..." />}
      {error && <ErrorView mensaje={error} onReintentar={() => { setCargando(true); cargarDatosTab(); }} />}

      {/* ESTADÍSTICAS */}
      {!cargando && !error && tab === "estadisticas" && (
        <div>
          <div className="stats-grid">
            <div className="stat-card">
              <span>Total Usuarios</span>
              <h2>{estadisticas.total_usuarios || 0}</h2>
            </div>
            <div className="stat-card">
              <span>Total Cursos</span>
              <h2>{estadisticas.total_cursos || 0}</h2>
            </div>
            <div className="stat-card">
              <span>Total Clases</span>
              <h2>{estadisticas.total_clases || 0}</h2>
            </div>
            <div className="stat-card">
              <span>Matrículas Activas</span>
              <h2>{estadisticas.matriculas_activas || 0}</h2>
            </div>
          </div>
        </div>
      )}

      {/* CURSOS */}
      {!cargando && !error && tab === "cursos" && (
        <div className="admin-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h3 style={{ margin: 0 }}>Gestión de Cursos</h3>
            <button onClick={() => abrirModalCurso()} className="btn-primary btn-sm">Nuevo Curso</button>
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Modalidad</th>
                  <th>Capacidad</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cursos.map((c) => (
                  <tr key={c.id}>
                    <td>#{c.id}</td>
                    <td><strong>{c.nombre}</strong></td>
                    <td style={{ textTransform: "capitalize" }}>{c.modalidad}</td>
                    <td>{c.capacidad}</td>
                    <td>
                      <span className={`badge ${c.activo ? "success" : "danger"}`}>
                        {c.activo ? "ACTIVO" : "INACTIVO"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button onClick={() => abrirModalCurso(c)} className="btn-secondary btn-sm">Editar</button>
                        <button
                          onClick={() => handleToggleCurso(c.id, c.activo)}
                          className="btn-secondary btn-sm"
                          style={{ color: c.activo ? "var(--danger)" : "var(--success)" }}
                        >
                          {c.activo ? "Desactivar" : "Activar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORÍAS */}
      {!cargando && !error && tab === "categorias" && (
        <div className="admin-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h3 style={{ margin: 0 }}>Gestión de Categorías</h3>
            <button onClick={() => abrirModalCat()} className="btn-primary btn-sm">Nueva Categoría</button>
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {categorias.map((cat) => (
                  <tr key={cat.id}>
                    <td>#{cat.id}</td>
                    <td><strong>{cat.nombre}</strong></td>
                    <td>{cat.descripcion || "-"}</td>
                    <td>
                      <span className={`badge ${cat.activo ? "success" : "danger"}`}>
                        {cat.activo ? "ACTIVA" : "INACTIVA"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button onClick={() => abrirModalCat(cat)} className="btn-secondary btn-sm">Editar</button>
                        <button
                          onClick={() => handleToggleCat(cat.id, cat.activo)}
                          className="btn-secondary btn-sm"
                          style={{ color: cat.activo ? "var(--danger)" : "var(--success)" }}
                        >
                          {cat.activo ? "Desactivar" : "Activar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CLASES */}
      {!cargando && !error && tab === "clases" && (
        <div className="admin-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h3 style={{ margin: 0 }}>Gestión de Clases y Horarios</h3>
            <button
              onClick={() => {
                setCursoIdClase(cursos[0]?.id || "");
                setDocenteIdClase(usuarios.find(u => u.rol === "docente")?.id || "");
                setModalClaseOpen(true);
              }}
              className="btn-primary btn-sm"
            >
              Nueva Clase
            </button>
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Curso</th>
                  <th>Docente</th>
                  <th>Modalidad</th>
                  <th>Inicio</th>
                  <th>Precio</th>
                  <th>Cupos</th>
                  <th>Estado / Aprobación</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {clases.map((cls) => {
                  const estadoClase = cls.estado || (cls.activo ? "publicada" : "pendiente_aprobacion");
                  const esPublicada = estadoClase === "publicada";
                  const esPendiente = estadoClase === "pendiente_aprobacion";

                  return (
                    <tr key={cls.id}>
                      <td><strong>{cls.curso?.nombre}</strong></td>
                      <td>{cls.docente?.nombres} {cls.docente?.apellidos}</td>
                      <td style={{ textTransform: "capitalize" }}>{cls.modalidad}</td>
                      <td>{cls.fecha_inicio}</td>
                      <td>S/ {cls.precio?.toFixed(2)}</td>
                      <td>{cls.cupos_disponibles} / {cls.cupo_maximo}</td>
                      <td>
                        <span className={`badge ${esPublicada ? "success" : esPendiente ? "warning" : "danger"}`} style={{ textTransform: "capitalize" }}>
                          {esPublicada ? "Publicada" : esPendiente ? "Pendiente" : "Rechazada"}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggleClase(cls.id, cls.activo)}
                          className="btn-secondary btn-sm"
                          style={{ color: cls.activo ? "var(--danger)" : "var(--success)" }}
                        >
                          {cls.activo ? "Desactivar" : "Activar"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* APROBACIONES DE CLASES */}
      {!cargando && !error && tab === "aprobaciones" && (
        <div className="admin-card">
          <h3 style={{ margin: "0 0 20px 0" }}>Propuestas de Clases Pendientes de Aprobación</h3>

          {clases.filter(c => (c.estado || (c.activo ? "publicada" : "pendiente_aprobacion")) === "pendiente_aprobacion").length === 0 ? (
            <VacioView
              titulo="No hay propuestas pendientes"
              descripcion="Todas las propuestas de clases enviadas por los docentes ya han sido procesadas."
            />
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Curso</th>
                    <th>Docente</th>
                    <th>Modalidad</th>
                    <th>Fechas</th>
                    <th>Cupos</th>
                    <th>Precio</th>
                    <th>Lugar / Enlace</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {clases.filter(c => (c.estado || (c.activo ? "publicada" : "pendiente_aprobacion")) === "pendiente_aprobacion").map((clase) => (
                    <tr key={clase.id}>
                      <td><strong>{clase.curso?.nombre}</strong></td>
                      <td>{clase.docente ? `${clase.docente.nombres} ${clase.docente.apellidos}` : "Por asignar"}</td>
                      <td style={{ textTransform: "capitalize" }}>{clase.modalidad}</td>
                      <td>{clase.fecha_inicio?.substring(0, 10)} – {clase.fecha_fin?.substring(0, 10)}</td>
                      <td>{clase.cupo_maximo}</td>
                      <td>S/ {clase.precio?.toFixed(2)}</td>
                      <td>{clase.lugar || clase.enlace_virtual || "Virtual"}</td>
                      <td>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            onClick={() => handleAprobarClase(clase.id, true)}
                            className="btn-primary btn-sm"
                            style={{ background: "var(--success)" }}
                          >
                            Aprobar
                          </button>
                          <button
                            onClick={() => handleAprobarClase(clase.id, false)}
                            className="btn-secondary btn-sm"
                            style={{ color: "var(--danger)", borderColor: "var(--danger)" }}
                          >
                            Rechazar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* USUARIOS */}
      {!cargando && !error && tab === "usuarios" && (
        <div className="admin-card">
          <h3 style={{ margin: "0 0 20px 0" }}>Gestión de Usuarios y Validaciones</h3>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.nombres} {u.apellidos}</strong></td>
                    <td>{u.correo}</td>
                    <td style={{ textTransform: "capitalize" }}>{u.rol}</td>
                    <td>
                      <span className={`badge ${u.activo ? "success" : "danger"}`}>
                        {u.activo ? "ACTIVO" : "INACTIVO"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <button
                          onClick={() => handleToggleUsuario(u.id, u.activo)}
                          className="btn-secondary btn-sm"
                          style={{ color: u.activo ? "var(--danger)" : "var(--success)" }}
                        >
                          {u.activo ? "Desactivar" : "Activar"}
                        </button>
                        {u.rol === "docente" && !u.validado && (
                          <button
                            onClick={() => handleValidarDocente(u.id)}
                            className="btn-primary btn-sm"
                            style={{ background: "var(--success)" }}
                          >
                            Validar Docente
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MATRÍCULAS */}
      {!cargando && !error && tab === "matriculas" && (
        <div className="admin-card">
          <h3 style={{ margin: "0 0 20px 0" }}>Matrículas Globales del Sistema</h3>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Estudiante</th>
                  <th>Curso / Clase</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Cambiar Estado</th>
                </tr>
              </thead>
              <tbody>
                {matriculas.map((m) => (
                  <tr key={m.id}>
                    <td><strong>{m.estudiante?.nombres} {m.estudiante?.apellidos}</strong></td>
                    <td>{m.clase?.curso?.nombre}</td>
                    <td>{m.fecha_matricula?.substring(0, 10)}</td>
                    <td>
                      <span className={`badge ${m.estado === "activa" ? "success" : m.estado === "pendiente_pago" ? "warning" : m.estado === "completada" ? "info" : "danger"}`}>
                        {m.estado === "pendiente_pago" ? "PENDIENTE DE PAGO" : m.estado.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <select
                        className="filter-select"
                        style={{ padding: "4px 8px", fontSize: "12px" }}
                        value={m.estado}
                        onChange={(e) => handleEstadoMatricula(m.id, e.target.value)}
                      >
                        <option value="activa">Activa</option>
                        <option value="completada">Completada</option>
                        <option value="cancelada">Cancelada</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!cargando && !error && tab === "pagos" && (
        <div className="admin-card">
          <h3 style={{ margin: "0 0 20px 0" }}>Gestión de Pagos</h3>
          <p style={{ fontSize: "13px", color: "var(--text-muted)", margin: "0 0 16px 0" }}>
            Aprueba o rechaza los comprobantes Yape/Plin registrados por los estudiantes. Confirmar un pago activa su matrícula.
          </p>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Estudiante</th>
                  <th>Monto</th>
                  <th>Método</th>
                  <th>Referencia</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pagos.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)", padding: "24px" }}>
                      No hay pagos registrados aún.
                    </td>
                  </tr>
                )}
                {pagos.map((p) => (
                  <tr key={p.pago_id}>
                    <td>{p.pago_id}</td>
                    <td><strong>{p.estudiante}</strong></td>
                    <td>S/ {Number(p.monto).toFixed(2)}</td>
                    <td style={{ textTransform: "capitalize" }}>{p.metodo}</td>
                    <td>{p.referencia || "-"}</td>
                    <td>
                      <span className={`badge ${p.estado === "completado" ? "success" : p.estado === "fallido" ? "danger" : "warning"}`}>
                        {p.estado.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      {(p.estado === "pendiente" || p.estado === "pendiente_aprobacion") ? (
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            onClick={() => handleEstadoPago(p.pago_id, "completado")}
                            className="btn-primary btn-sm"
                          >
                            Confirmar
                          </button>
                          <button
                            onClick={() => handleEstadoPago(p.pago_id, "fallido")}
                            className="btn-secondary btn-sm"
                            style={{ color: "var(--danger)", borderColor: "var(--danger)" }}
                          >
                            Rechazar
                          </button>
                        </div>
                      ) : (
                        <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL CURSO */}
      {modalCursoOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3>{cursoEditando ? "Editar Curso" : "Nuevo Curso"}</h3>
              <button className="close-btn" onClick={() => setModalCursoOpen(false)}>×</button>
            </div>

            <form onSubmit={handleGuardarCurso}>
              <div className="form-group">
                <label>Categoría</label>
                <select
                  className="filter-select"
                  style={{ width: "100%" }}
                  value={categoriaIdCurso}
                  onChange={(e) => setCategoriaIdCurso(e.target.value)}
                >
                  <option value="">Sin categoría</option>
                  {categorias.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Nombre del Curso</label>
                <input
                  type="text"
                  required
                  value={nombreCurso}
                  onChange={(e) => setNombreCurso(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Modalidad</label>
                <select
                  className="filter-select"
                  style={{ width: "100%" }}
                  value={modalidadCurso}
                  onChange={(e) => setModalidadCurso(e.target.value)}
                >
                  <option value="virtual">Virtual</option>
                  <option value="presencial">Presencial</option>
                </select>
              </div>

              <div className="form-group">
                <label>Capacidad</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={capacidadCurso}
                  onChange={(e) => setCapacidadCurso(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Descripción</label>
                <textarea
                  rows={3}
                  className="search-input"
                  style={{ width: "100%", borderRadius: "8px" }}
                  value={descCurso}
                  onChange={(e) => setDescCurso(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setModalCursoOpen(false)}>Cancelar</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CATEGORÍA */}
      {modalCatOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3>{catEditando ? "Editar Categoría" : "Nueva Categoría"}</h3>
              <button className="close-btn" onClick={() => setModalCatOpen(false)}>×</button>
            </div>

            <form onSubmit={handleGuardarCategoria}>
              <div className="form-group">
                <label>Nombre</label>
                <input
                  type="text"
                  required
                  value={nombreCat}
                  onChange={(e) => setNombreCat(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Descripción</label>
                <textarea
                  rows={3}
                  className="search-input"
                  style={{ width: "100%", borderRadius: "8px" }}
                  value={descCat}
                  onChange={(e) => setDescCat(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setModalCatOpen(false)}>Cancelar</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CLASE */}
      {modalClaseOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Crear Nueva Clase</h3>
              <button className="close-btn" onClick={() => setModalClaseOpen(false)}>×</button>
            </div>

            <form onSubmit={handleGuardarClase}>
              <div className="form-group">
                <label>Curso</label>
                <select
                  className="filter-select"
                  style={{ width: "100%" }}
                  value={cursoIdClase}
                  onChange={(e) => setCursoIdClase(e.target.value)}
                >
                  {cursos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Docente</label>
                <select
                  className="filter-select"
                  style={{ width: "100%" }}
                  value={docenteIdClase}
                  onChange={(e) => setDocenteIdClase(e.target.value)}
                >
                  {usuarios.filter(u => u.rol === "docente").map(d => <option key={d.id} value={d.id}>{d.nombres} {d.apellidos}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Modalidad</label>
                <select
                  className="filter-select"
                  style={{ width: "100%" }}
                  value={modalidadClase}
                  onChange={(e) => setModalidadClase(e.target.value)}
                >
                  <option value="presencial">Presencial</option>
                  <option value="virtual">Virtual</option>
                  <option value="hibrida">Híbrida</option>
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label>Fecha Inicio</label>
                  <input
                    type="date"
                    required
                    value={fechaInicioClase}
                    onChange={(e) => setFechaInicioClase(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Fecha Fin</label>
                  <input
                    type="date"
                    required
                    value={fechaFinClase}
                    onChange={(e) => setFechaFinClase(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div className="form-group">
                  <label>Cupo Máximo</label>
                  <input
                    type="number"
                    required
                    value={cupoClase}
                    onChange={(e) => setCupoClase(Number(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>Precio (S/)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={precioClase}
                    onChange={(e) => setPrecioClase(Number(e.target.value))}
                  />
                </div>
              </div>

              {modalidadClase !== "virtual" && (
                <>
                  <div className="form-group">
                    <label>Lugar / Aula</label>
                    <input
                      type="text"
                      placeholder="Ej. Aula 302 - Campus Principal"
                      value={lugarClase}
                      onChange={(e) => setLugarClase(e.target.value)}
                    />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <div className="form-group">
                      <label>Latitud (opcional)</label>
                      <input
                        type="number"
                        step="any"
                        placeholder="Ej. -12.0464"
                        value={latClase}
                        onChange={(e) => setLatClase(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Longitud (opcional)</label>
                      <input
                        type="number"
                        step="any"
                        placeholder="Ej. -77.0428"
                        value={lngClase}
                        onChange={(e) => setLngClase(e.target.value)}
                      />
                    </div>
                  </div>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "-10px", marginBottom: "16px" }}>
                    Para clases presenciales marca las coordenadas en <a href="https://www.google.com/maps" target="_blank" rel="noreferrer" style={{ color: "var(--primary)" }}>Google Maps</a> (clic derecho → copiar coordenadas).
                  </p>
                </>
              )}

              {modalidadClase !== "presencial" && (
                <div className="form-group">
                  <label>Enlace Virtual</label>
                  <input
                    type="text"
                    placeholder="https://meet.google.com/..."
                    value={enlaceClase}
                    onChange={(e) => setEnlaceClase(e.target.value)}
                  />
                </div>
              )}

              <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setModalClaseOpen(false)}>Cancelar</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Crear Clase</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
