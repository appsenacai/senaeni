import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Principal from "./pages/public/Principal";
import Registro from "./pages/auth/Register";
import Login from "./pages/auth/Login";
import Usuario from "./pages/usuario/Usuario";
import RutaProtegida from "./components/common/RutaProtegida";
import Administrador from "./pages/admin/Admin";
import GestionCursos from "./pages/cursos/GestionCursos";
import GestionUsuarios from "./pages/admin/Gestion_Usuarios";
import CursosDisponibles from "./pages/cursos/CursosDisponibles";
import VerificarMisCursos from "./pages/cursos/VerificarMisCursos";
import EnviarNotificacionPorArea from "./pages/notificaciones/notificaciones";
import MisNotificaciones from "./pages/notificaciones/MisNotificaciones";
import SubirEvidencias from "./pages/usuario/SubirEvidencias";
import Configuracion from "./pages/usuario/Configuracion";
import Monitoria from "./pages/admin/Monitoria";
import DetallesFormador from "./pages/admin/DetallesFormador";
import BulkUpload from "./pages/admin/BulkUpload";
import BulkUploadCourses from "./pages/cursos/BulkUploadCourses";
import TourHelpButton from "./components/common/TourHelpButton";
import { initTheme } from "./utils/theme";
import 'bootstrap-icons/font/bootstrap-icons.css';
import "./styles/global.css";

initTheme();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <TourHelpButton />
      <Routes>
        <Route path="/" element={<Principal />} />
        <Route path="/register" element={<Registro />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/notificaciones"
          element={
            <RutaProtegida rolRequerido="Administrador">
              <EnviarNotificacionPorArea />
            </RutaProtegida>
          }
        />
        <Route
          path="/mis-notificaciones"
          element={
            <RutaProtegida>
              <MisNotificaciones />
            </RutaProtegida>
          }
        />
        <Route
          path="/subir-evidencias"
          element={
            <RutaProtegida>
              <SubirEvidencias />
            </RutaProtegida>
          }
        />


        <Route
          path="/usuario"
          element={
            <RutaProtegida>
              <Usuario />
            </RutaProtegida>
          }
        />

        <Route
          path="/admin"
          element={
            <RutaProtegida rolRequerido="Administrador">
              <Administrador />
            </RutaProtegida>
          }
        />

        <Route
          path="/gestion-cursos"
          element={
            <RutaProtegida rolRequerido="Administrador">
              <GestionCursos />
            </RutaProtegida>
          }
        />

        <Route
          path="/gestion-usuarios"
          element={
            <RutaProtegida rolRequerido="Administrador">
              <GestionUsuarios />
            </RutaProtegida>
          }
        />
        <Route
          path="/upload-usuarios"
          element={
            <RutaProtegida rolRequerido="Administrador">
              <BulkUpload />
            </RutaProtegida>
          }
        />
        <Route
          path="/upload-cursos"
          element={
            <RutaProtegida rolRequerido="Administrador">
              <BulkUploadCourses />
            </RutaProtegida>
          }
        />

        <Route
          path="/cursos-disponibles"
          element={
            <RutaProtegida>
              <CursosDisponibles />
            </RutaProtegida>
          }
        />

        <Route
          path="/verificar-mis-cursos"
          element={
            <RutaProtegida rolRequerido="Formador">
              <VerificarMisCursos />
            </RutaProtegida>
          }
        />

        <Route
          path="/configuracion"
          element={
            <RutaProtegida>
              <Configuracion />
            </RutaProtegida>
          }
        />

        <Route
          path="/monitoria"
          element={
            <RutaProtegida rolRequerido="Administrador">
              <Monitoria />
            </RutaProtegida>
          }
        />
        <Route
          path="/detalles-formador/:formadorId"
          element={
            <RutaProtegida rolRequerido="Administrador">
              <DetallesFormador />
            </RutaProtegida>
          }
        />

        <Route
          path="/administrador"
          element={<Navigate to="/admin" replace />}
        />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
