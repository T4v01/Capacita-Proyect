import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { obtenerMisClases, obtenerClases } from "../services/api";

export default function Panel({ rol }) {
  const navigate = useNavigate();

  const [clases, setClases] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");
  const rolGuardado = localStorage.getItem("rol");

  // Cargar clases del docente
  useEffect(() => {
    if (rol !== "docente" || !token || rolGuardado !== rol) {
      return;
    }

    async function cargarClases() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerMisClases();
        setClases(Array.isArray(datos) ? datos : []);
      } catch (err) {
        setError(err.message || "No se pudieron cargar las clases");
      } finally {
        setCargando(false);
      }
    }

    cargarClases();
  }, [rol, token, rolGuardado]);

  // Cargar clases disponibles para estudiante
  useEffect(() => {
    if (rol !== "estudiante" || !token || rolGuardado !== rol) {
      return;
    }

    async function cargarClases() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerClases();
        setClases(Array.isArray(datos) ? datos : []);
      } catch (err) {
        setError(err.message || "No se pudieron cargar las clases");
      } finally {
        setCargando(false);
      }
    }

    cargarClases();
  }, [rol, token, rolGuardado]);

  if (!token || rolGuardado !== rol) {
    return <Navigate to="/" replace />;
  }

  const usuario = JSON.parse(
    localStorage.getItem("usuario") || "{}"
  );

  function cerrarSesion() {
    localStorage.removeItem("token");
    localStorage.removeItem("rol");
    localStorage.removeItem("usuario");

    navigate("/", { replace: true });
  }

  return (
    <main className="panel-container">
      <section className="panel-card">
        <p className="panel-subtitle">Sistema de Matrículas</p>

        <h1>Bienvenido, {usuario.nombres || "usuario"}</h1>

        <p>
          Has iniciado sesión como: <strong>{rol}</strong>
        </p>

        {/* PANEL DEL DOCENTE */}
        {rol === "docente" && (
          <section>
            <h2>Mis clases</h2>

            {cargando && <p>Cargando clases...</p>}

            {error && (
              <p className="error-message">{error}</p>
            )}

            {!cargando && !error && clases.length === 0 && (
              <p>No tienes clases asignadas.</p>
            )}

            {!cargando && !error && clases.length > 0 && (
              <div className="tabla-contenedor">
                <table>
                  <thead>
                    <tr>
                      <th>Curso</th>
                      <th>Modalidad</th>
                      <th>Ocupados</th>
                      <th>Disponibles</th>
                    </tr>
                  </thead>

                  <tbody>
                    {clases.map((clase) => (
                      <tr key={clase.clase_id}>
                        <td>{clase.curso}</td>
                        <td>{clase.modalidad}</td>
                        <td>{clase.cupos_ocupados}</td>
                        <td>{clase.cupos_disponibles}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* PANEL DEL ESTUDIANTE */}
        {rol === "estudiante" && (
          <section>
            <h2>Clases disponibles</h2>

            {cargando && <p>Cargando clases...</p>}

            {error && (
              <p className="error-message">{error}</p>
            )}

            {!cargando && !error && clases.length === 0 && (
              <p>No hay clases disponibles.</p>
            )}

            {!cargando && !error && clases.length > 0 && (
              <div className="tabla-contenedor">
                <table>
                  <thead>
                    <tr>
                      <th>Curso ID</th>
                      <th>Modalidad</th>
                      <th>Inicio</th>
                      <th>Fin</th>
                      <th>Precio</th>
                      <th>Cupo máximo</th>
                      <th>Acción</th>
                    </tr>
                  </thead>

                  <tbody>
                    {clases.map((clase) => (
                      <tr key={clase.id}>
                        <td>{clase.curso_id}</td>
                        <td>{clase.modalidad}</td>
                        <td>
                          {new Date(
                            clase.fecha_inicio
                          ).toLocaleDateString()}
                        </td>
                        <td>
                          {new Date(
                            clase.fecha_fin
                          ).toLocaleDateString()}
                        </td>
                        <td>S/ {clase.precio}</td>
                        <td>{clase.cupo_maximo}</td>
                        <td>
                          <button type="button">
                            Matricularme
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* PANEL DEL ADMINISTRADOR */}
        {rol === "administrador" && (
          <p>
            Próximamente podrás gestionar cursos, usuarios y
            matrículas.
          </p>
        )}

        <button onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </section>
    </main>
  );
}