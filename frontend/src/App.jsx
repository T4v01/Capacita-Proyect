import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import EstudianteCatalogo from "./pages/EstudianteCatalogo";
import EstudianteMatriculas from "./pages/EstudianteMatriculas";
import DetalleClase from "./pages/DetalleClase";
import DocentePanel from "./pages/DocentePanel";
import AdministradorPanel from "./pages/AdministradorPanel";
import Perfil from "./pages/Perfil";
import ConstanciaVista from "./pages/ConstanciaVista";
import VerificarConstancia from "./pages/VerificarConstancia";

function RutaProtegida({ children, rolRequerido }) {
  const token = localStorage.getItem("token");
  const usuarioStr = localStorage.getItem("usuario");

  if (!token || !usuarioStr) {
    return <Navigate to="/login" replace />;
  }

  const usuario = JSON.parse(usuarioStr);
  if (rolRequerido && usuario.rol !== rolRequerido) {
    // Redirigir según su rol correspondiente
    if (usuario.rol === "administrador") return <Navigate to="/administrador" replace />;
    if (usuario.rol === "docente") return <Navigate to="/docente" replace />;
    return <Navigate to="/estudiante" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        {/* Rutas Estudiante */}
        <Route
          path="/estudiante"
          element={
            <RutaProtegida rolRequerido="estudiante">
              <EstudianteCatalogo />
            </RutaProtegida>
          }
        />
        <Route
          path="/clase/:id"
          element={
            <RutaProtegida>
              <DetalleClase />
            </RutaProtegida>
          }
        />
        <Route
          path="/mis-matriculas"
          element={
            <RutaProtegida rolRequerido="estudiante">
              <EstudianteMatriculas />
            </RutaProtegida>
          }
        />

        {/* Rutas Docente */}
        <Route
          path="/docente"
          element={
            <RutaProtegida rolRequerido="docente">
              <DocentePanel />
            </RutaProtegida>
          }
        />

        {/* Rutas Administrador */}
        <Route
          path="/administrador"
          element={
            <RutaProtegida rolRequerido="administrador">
              <AdministradorPanel />
            </RutaProtegida>
          }
        />

        {/* Perfil compartido */}
        <Route
          path="/perfil"
          element={
            <RutaProtegida>
              <Perfil />
            </RutaProtegida>
          }
        />

        {/* Constancias */}
        <Route
          path="/constancia/:codigo"
          element={
            <RutaProtegida rolRequerido="estudiante">
              <ConstanciaVista />
            </RutaProtegida>
          }
        />
        <Route path="/verificar-constancia" element={<VerificarConstancia />} />
        <Route path="/verificar-constancia/:codigoParam" element={<VerificarConstancia />} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
