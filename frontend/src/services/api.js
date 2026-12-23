

const API_URL = "http://127.0.0.1:8000";

function getHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function iniciarSesion(correo, password) {
  const respuesta = await fetch(`${API_URL}/usuarios/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo, password }),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo iniciar sesión");
  }
  return datos;
}

export async function registrarUsuario(datosUsuario) {
  const respuesta = await fetch(`${API_URL}/usuarios/registro`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datosUsuario),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo registrar el usuario");
  }
  return datos;
}

export async function obtenerClases() {
  const respuesta = await fetch(`${API_URL}/clases`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener las clases");
  }
  return datos;
}

export async function obtenerClaseDetalle(id) {
  const respuesta = await fetch(`${API_URL}/clases/${id}`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo obtener el detalle de la clase");
  }
  return datos;
}

export async function obtenerResenasClase(id) {
  const respuesta = await fetch(`${API_URL}/clases/${id}/resenas`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener las reseñas");
  }
  return datos;
}

export async function crearClase(claseData) {
  const token = localStorage.getItem("token");
  const filtered = Object.fromEntries(Object.entries(claseData).filter(([_, v]) => v !== null && v !== undefined && v !== ""));
  // la API recibe los campos como query params (POST /clases?curso_id=...)
  const query = new URLSearchParams(filtered).toString();
  const respuesta = await fetch(`${API_URL}/clases?${query}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo crear la clase");
  }
  return datos;
}

// (la edicion de clases no esta implementada en la API v2; se elimino el stub no usado)

export async function cambiarEstadoClase(id, activo) {
  const respuesta = await fetch(`${API_URL}/clases/${id}/estado`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ activo }),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo cambiar estado de clase");
  }
  return datos;
}

export async function obtenerMisClases() {
  const respuesta = await fetch(`${API_URL}/docente/mis-clases`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener las clases del docente");
  }
  return datos;
}

export async function obtenerEstudiantesClase(claseId) {
  const respuesta = await fetch(`${API_URL}/docente/clases/${claseId}/estudiantes`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener los estudiantes");
  }
  return datos;
}

export async function matricularse(clase_id) {
  const respuesta = await fetch(`${API_URL}/matriculas`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ clase_id }),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo realizar la matrícula");
  }
  return datos;
}

export async function obtenerMisMatriculas() {
  const respuesta = await fetch(`${API_URL}/matriculas/mis-matriculas`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener tus matrículas");
  }
  return datos;
}

export async function cancelarMatricula(matriculaId) {
  const respuesta = await fetch(`${API_URL}/matriculas/${matriculaId}/cancelar`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo cancelar la matrícula");
  }
  return datos;
}

export async function obtenerCursos() {
  const respuesta = await fetch(`${API_URL}/cursos`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener los cursos");
  }
  return datos;
}

export async function crearCurso(params) {
  const token = localStorage.getItem("token");
  const filtered = Object.fromEntries(Object.entries(params).filter(([_, v]) => v !== null && v !== undefined && v !== ""));
  const query = new URLSearchParams(filtered).toString();
  const respuesta = await fetch(`${API_URL}/cursos?${query}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo crear el curso");
  }
  return datos;
}

export async function actualizarCurso(id, cursoData) {
  const token = localStorage.getItem("token");
  const filtered = Object.fromEntries(Object.entries(cursoData).filter(([_, v]) => v !== null && v !== undefined && v !== ""));
  const query = new URLSearchParams(filtered).toString();
  const respuesta = await fetch(`${API_URL}/cursos/${id}?${query}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo actualizar el curso");
  }
  return datos;
}

export async function cambiarEstadoCurso(id, activo) {
  const respuesta = await fetch(`${API_URL}/cursos/${id}/estado`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ activo }),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo cambiar estado del curso");
  }
  return datos;
}

export async function obtenerCategorias() {
  const respuesta = await fetch(`${API_URL}/categorias`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener las categorías");
  }
  return datos;
}

export async function crearCategoria(params) {
  const token = localStorage.getItem("token");
  const query = new URLSearchParams(params).toString();
  const respuesta = await fetch(`${API_URL}/categorias?${query}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo crear la categoría");
  }
  return datos;
}

export async function actualizarCategoria(id, catData) {
  const respuesta = await fetch(`${API_URL}/categorias/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(catData),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo actualizar la categoría");
  }
  return datos;
}

export async function cambiarEstadoCategoria(id, activo) {
  const respuesta = await fetch(`${API_URL}/categorias/${id}/estado`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ activo }),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo cambiar estado de categoría");
  }
  return datos;
}

export async function obtenerUsuarios() {
  const respuesta = await fetch(`${API_URL}/usuarios`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener los usuarios");
  }
  return datos;
}

export async function cambiarEstadoUsuario(id, activo) {
  const respuesta = await fetch(`${API_URL}/usuarios/${id}/estado`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ activo }),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo cambiar estado de usuario");
  }
  return datos;
}

export async function cambiarRolUsuario(id, rol_id) {
  const respuesta = await fetch(`${API_URL}/usuarios/${id}/rol`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ rol_id }),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo cambiar el rol del usuario");
  }
  return datos;
}

export async function obtenerAdminMatriculas() {
  const respuesta = await fetch(`${API_URL}/admin/matriculas`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener las matrículas de administrador");
  }
  return datos;
}

export async function cambiarEstadoMatriculaAdmin(id, estado) {
  const respuesta = await fetch(`${API_URL}/admin/matriculas/${id}/estado`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ estado }),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo cambiar estado de matrícula");
  }
  return datos;
}

export async function obtenerAdminEstadisticas() {
  const respuesta = await fetch(`${API_URL}/admin/estadisticas`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener las estadísticas");
  }
  // La API agrupa las métricas por dominio: { usuarios: { total, activos }, ... }
  // El panel las espera planas: { total_usuarios, total_cursos, ... }
  return {
    total_usuarios: datos.usuarios?.total ?? 0,
    total_cursos: datos.cursos?.total ?? 0,
    total_clases: datos.clases?.total ?? 0,
    total_matriculas: datos.matriculas?.total ?? 0,
    matriculas_activas: datos.matriculas?.activas ?? 0,
    matriculas_canceladas: datos.matriculas?.canceladas ?? 0,
    matriculas_completadas: datos.matriculas?.completadas ?? 0,
  };
}

// --- Notificaciones ---

export async function obtenerNotificaciones() {
  const respuesta = await fetch(`${API_URL}/notificaciones`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener las notificaciones");
  }
  return datos;
}

export async function marcarNotificacionLeida(id) {
  const respuesta = await fetch(`${API_URL}/notificaciones/${id}/leer`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo marcar la notificación");
  }
  return datos;
}

export async function marcarTodasLeidas() {
  const respuesta = await fetch(`${API_URL}/notificaciones/leer-todas`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron marcar todas las notificaciones");
  }
  return datos;
}

// --- Mensajes por clase ---

export async function obtenerMensajesClase(id) {
  const respuesta = await fetch(`${API_URL}/clases/${id}/mensajes`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener los mensajes");
  }
  return datos;
}

export async function enviarMensajeClase(id, contenido) {
  const respuesta = await fetch(`${API_URL}/clases/${id}/mensajes`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ contenido }),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo enviar el mensaje");
  }
  return datos;
}

// --- Constancias ---

export async function obtenerConstancia(matriculaId) {
  const respuesta = await fetch(`${API_URL}/matriculas/${matriculaId}/constancia`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo obtener la constancia");
  }
  return datos;
}

export async function verificarConstancia(codigo) {
  const respuesta = await fetch(`${API_URL}/constancias/verificar/${codigo}`);
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo verificar la constancia");
  }
  return datos;
}

// --- Aprobación y Estadísticas Docente ---

export async function aprobarClase(id, aprobar, motivo = "") {
  const respuesta = await fetch(`${API_URL}/clases/${id}/aprobacion`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ aprobar, motivo }),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo procesar la aprobación de la clase");
  }
  return datos;
}

export async function obtenerEstadisticasDocente() {
  const respuesta = await fetch(`${API_URL}/docente/estadisticas`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener las estadísticas del docente");
  }
  return datos;
}


export async function crearPreferenciaPago(matriculaId) {
  const respuesta = await fetch(`${API_URL}/pagos/crear-preferencia?matricula_id=${matriculaId}`, {
    method: "POST",
    headers: getHeaders(),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo iniciar el pago");
  }
  return datos;
}

export async function registrarPagoManual(matriculaId, referenciaManual, metodo = "transferencia") {
  const query = new URLSearchParams({ matricula_id: matriculaId, referencia_manual: referenciaManual, metodo }).toString();
  const respuesta = await fetch(`${API_URL}/pagos/manual?${query}`, {
    method: "POST",
    headers: getHeaders(),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo registrar el comprobante");
  }
  return datos;
}

export async function obtenerPagosAdmin() {
  const respuesta = await fetch(`${API_URL}/admin/pagos`, { headers: getHeaders() });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudieron obtener los pagos");
  }
  return datos;
}

export async function cambiarEstadoPago(pagoId, estado) {
  const respuesta = await fetch(`${API_URL}/pagos/${pagoId}/estado?estado=${estado}`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(typeof datos.detail === "string" ? datos.detail : "No se pudo actualizar el estado del pago");
  }
  return datos;
}
