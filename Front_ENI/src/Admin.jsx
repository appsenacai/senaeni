import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "./config/api";

export default function Administrador() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [notificacionesNoLeidas, setNotificacionesNoLeidas] = useState(0);
  const [menuAbierto, setMenuAbierto] = useState(false);

  useEffect(() => {
    const datosUsuario = JSON.parse(localStorage.getItem("usuario"));
    const token = localStorage.getItem("token");

    if (!token || !datosUsuario) {
      navigate("/login");
    } else if (datosUsuario.rol !== "Administrador") {
      navigate("/usuario");
    } else {
      setUsuario(datosUsuario);
    }
  }, [navigate]);

  useEffect(() => {
    const cargarNotificacionesNoLeidas = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const res = await fetch(apiUrl("/api/usuarios/mis-notificaciones"), {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        const noLeidas = (data.notificaciones || []).filter((n) => !n.leida).length;
        setNotificacionesNoLeidas(noLeidas);
      } catch (error) {
        console.error("Error al cargar notificaciones:", error);
      }
    };

    cargarNotificacionesNoLeidas();
    const interval = setInterval(cargarNotificacionesNoLeidas, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatearContador = (cantidad) => {
    if (cantidad > 99) return "99+";
    return cantidad.toString();
  };

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    localStorage.removeItem("requiereCambioPassword");
    navigate("/login");
  };

  if (!usuario) return <p className="loading-text">Cargando...</p>;

  return (
    <div className="admin-container">
      <header className="admin-header">
        <div className="admin-top">
          <div className="admin-welcome">
            <h2 className="welcome-text">
              Bienvenido, {usuario.nombre} (Administrador){" "}
              <i className="bi bi-person-gear emoji-bounce" aria-hidden="true"></i>
            </h2>
          </div>

          <button
            className="menu-toggle"
            type="button"
            aria-label="Abrir o cerrar menú"
            onClick={() => setMenuAbierto((prev) => !prev)}
          >
            <i className={`bi ${menuAbierto ? "bi-x-lg" : "bi-list"}`} aria-hidden="true"></i>
          </button>

          <div className={`header-buttons ${menuAbierto ? "active" : ""}`}>
            <button
              className="btn-anim btn-notificacion"
              type="button"
              onClick={() => navigate("/notificaciones")}
            >
              <i className="bi bi-bell-fill" aria-hidden="true"></i>
              <span>Enviar Notificación</span>
            </button>

            <button
              className="btn-anim btn-con-badge"
              type="button"
              onClick={() => navigate("/mis-notificaciones")}
            >
              <i className="bi bi-app-indicator" aria-hidden="true"></i>
              <span>Mis notificaciones</span>
              {notificacionesNoLeidas > 0 && (
                <span className="notification-badge">
                  {formatearContador(notificacionesNoLeidas)}
                </span>
              )}
            </button>

            <button
              className="btn-anim btn-cerrar"
              type="button"
              onClick={cerrarSesion}
            >
              <i className="bi bi-box-arrow-right" aria-hidden="true"></i>
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <h3>
          Panel de Administración <i className="bi bi-gear-fill" aria-hidden="true"></i>
        </h3>

        <div className="dashboard-grid">
          <button
            className="dashboard-card clickable-card"
            type="button"
            onClick={() => navigate("/gestion-usuarios")}
          >
            <div className="card-icon">
              <i className="bi bi-people-fill" aria-hidden="true"></i>
            </div>
            <h4>Gestión de Usuarios</h4>
            <p>Administra los usuarios del sistema</p>
            <div className="card-hover-indicator">
              <i className="bi bi-arrow-right-circle-fill" aria-hidden="true"></i>
            </div>
          </button>

          <button
            className="dashboard-card clickable-card"
            type="button"
            onClick={() => navigate("/gestion-cursos")}
          >
            <div className="card-icon">
              <i className="bi bi-journal-bookmark-fill" aria-hidden="true"></i>
            </div>
            <h4>Gestión de Cursos</h4>
            <p>Crea, edita y elimina cursos</p>
            <div className="card-hover-indicator">
              <i className="bi bi-arrow-right-circle-fill" aria-hidden="true"></i>
            </div>
          </button>

          <button
            className="dashboard-card clickable-card"
            type="button"
            onClick={() => navigate("/monitoria")}
          >
            <div className="card-icon">
              <i className="bi bi-clipboard2-check-fill" aria-hidden="true"></i>
            </div>
            <h4>Monitoría</h4>
            <p>Revisa formadores sin evidencias</p>
            <div className="card-hover-indicator">
              <i className="bi bi-arrow-right-circle-fill" aria-hidden="true"></i>
            </div>
          </button>

          <button
            className="dashboard-card clickable-card"
            type="button"
            onClick={() => navigate("/configuracion")}
          >
            <div className="card-icon">
              <i className="bi bi-sliders" aria-hidden="true"></i>
            </div>
            <h4>Configuración</h4>
            <p>Ajusta los parámetros del sistema</p>
            <div className="card-hover-indicator">
              <i className="bi bi-arrow-right-circle-fill" aria-hidden="true"></i>
            </div>
          </button>
        </div>
      </main>

      <footer className="admin-footer">Panel ENI © {new Date().getFullYear()}</footer>
    </div>
  );
}