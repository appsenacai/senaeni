import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "./config/api";
import GetAllCourses from "./services/Cursos/GetAllCourses";
import GetCoursesByArea from "./services/Cursos/GetCoursesByArea";
import GetUserEnrollments from "./services/Inscripciones/GetUserEnrollments";

export default function Usuario() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [cursosDisponibles, setCursosDisponibles] = useState([]);
  const [misInscripciones, setMisInscripciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notificacionesNoLeidas, setNotificacionesNoLeidas] = useState(0);
  const [toastAprobacion, setToastAprobacion] = useState("");
  const [menuAbierto, setMenuAbierto] = useState(false);
  const toastTimeoutRef = useRef(null);

  const mostrarPopupAprobacion = (notificaciones = []) => {
    const usuarioData = JSON.parse(localStorage.getItem("usuario") || "{}");
    const usuarioId = usuarioData?.id;
    if (!usuarioId) return;

    const key = `lastApprovalPopupNotifId_${usuarioId}`;
    const lastShownId = Number(localStorage.getItem(key) || 0);

    const aprobaciones = notificaciones
      .filter((n) => !n.leida)
      .filter((n) => {
        const asunto = String(n.asunto || "").toLowerCase();
        const mensaje = String(n.mensaje || "").toLowerCase();
        return (
          asunto.includes("evidencia aprobada") ||
          (mensaje.includes("evidencia") && mensaje.includes("aprobada"))
        );
      })
      .sort((a, b) => Number(a.id) - Number(b.id));

    const nuevas = aprobaciones.filter((n) => Number(n.id) > lastShownId);
    if (nuevas.length === 0) return;

    const ultima = nuevas[nuevas.length - 1];
    setToastAprobacion("Su evidencia ha sido aprobada por el administrador");
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = setTimeout(() => {
      setToastAprobacion("");
      toastTimeoutRef.current = null;
    }, 4500);
    localStorage.setItem(key, String(ultima.id));
  };

  useEffect(() => {
    const datosUsuario = JSON.parse(localStorage.getItem("usuario"));
    const token = localStorage.getItem("token");

    if (!token || !datosUsuario) {
      navigate("/login");
    } else {
      setUsuario(datosUsuario);
      loadCursosData();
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
        const notificaciones = data.notificaciones || [];
        const noLeidas = notificaciones.filter((n) => !n.leida).length;
        setNotificacionesNoLeidas(noLeidas);
        mostrarPopupAprobacion(notificaciones);
      } catch (error) {
        console.error("Error al cargar notificaciones:", error);
      }
    };

    cargarNotificacionesNoLeidas();
    const interval = setInterval(cargarNotificacionesNoLeidas, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  const formatearContador = (cantidad) => {
    if (cantidad > 99) return "99+";
    return cantidad.toString();
  };

  const loadCursosData = async () => {
    try {
      const datosUsuario = JSON.parse(localStorage.getItem("usuario"));
      let cursosData = [];

      if (datosUsuario?.rol === "Formador" && datosUsuario?.areaId) {
        try {
          cursosData = await GetCoursesByArea(datosUsuario.areaId);
        } catch (err) {
          console.warn("Error al obtener cursos por área:", err);
          cursosData = [];
        }
      } else {
        cursosData = await GetAllCourses();
      }

      const inscripcionesData = await GetUserEnrollments();
      setCursosDisponibles(Array.isArray(cursosData) ? cursosData : []);
      setMisInscripciones(Array.isArray(inscripcionesData) ? inscripcionesData : []);
    } catch (error) {
      console.error("Error cargando datos de cursos:", error);
    } finally {
      setLoading(false);
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    localStorage.removeItem("requiereCambioPassword");
    navigate("/login");
  };

  if (!usuario) return <p className="loading-text">Cargando...</p>;

  const esFormador = usuario.rol === "Formador";

  return (
    <div className="usuario-container">
      {toastAprobacion && (
        <div className="toast-aprobacion-evidencia" role="status" aria-live="polite">
          <span className="toast-aprobacion-icon">
            <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
          </span>
          <span>{toastAprobacion}</span>
          <button
            type="button"
            className="toast-aprobacion-close"
            aria-label="Cerrar notificación"
            onClick={() => {
              setToastAprobacion("");
              if (toastTimeoutRef.current) {
                clearTimeout(toastTimeoutRef.current);
                toastTimeoutRef.current = null;
              }
            }}
          >
            <i className="bi bi-x" aria-hidden="true"></i>
          </button>
        </div>
      )}

      <header className="usuario-header">
        <div className="admin-top">
          <div className="admin-welcome">
            <h2 className="welcome-text">
              Bienvenido, {usuario.nombre} ({usuario.rol}){" "}
              <i className="bi bi-person-badge emoji-bounce" aria-hidden="true"></i>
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

      <main className="usuario-main usuario-main--dashboard">
        <h3>
          Panel de {usuario.rol} <i className="bi bi-grid-1x2-fill" aria-hidden="true"></i>
        </h3>

        <div className="dashboard-grid">
          <button
            className="dashboard-card clickable-card"
            type="button"
            onClick={() =>
              navigate(esFormador ? "/verificar-mis-cursos" : "/cursos-disponibles")
            }
          >
            <div className="card-icon">
              <i
                className={`bi ${esFormador ? "bi-clipboard2-check-fill" : "bi-journal-check"}`}
                aria-hidden="true"
              ></i>
            </div>
            <h4>{esFormador ? "Mis Cursos Asignados" : "Mis Inscripciones"}</h4>
            <p>
              {esFormador
                ? "Verifica los cursos asignados a tu área de formación"
                : "Consulta el estado y detalle de tus cursos inscritos"}
            </p>
            {esFormador ? (
              <span className="usuario-card-meta usuario-card-meta--formador">
                <i className="bi bi-person-workspace" aria-hidden="true"></i> Vista Formador
              </span>
            ) : (
              <span className="usuario-card-meta">
                {loading
                  ? "Cargando..."
                  : `${misInscripciones.length} inscrito${misInscripciones.length !== 1 ? "s" : ""}`}
              </span>
            )}
            <div className="card-hover-indicator">
              <i className="bi bi-arrow-right-circle-fill" aria-hidden="true"></i>
            </div>
          </button>

          <button
            className="dashboard-card clickable-card"
            type="button"
            onClick={() => navigate("/cursos-disponibles")}
          >
            <div className="card-icon">
              <i className="bi bi-mortarboard-fill" aria-hidden="true"></i>
            </div>
            <h4>Cursos Disponibles</h4>
            <p>
              {esFormador
                ? "Explora los cursos habilitados para tu red e inscríbete"
                : "Explora la oferta formativa e inscríbete a nuevos cursos"}
            </p>
            <span className="usuario-card-meta">
              {loading
                ? "Cargando..."
                : `${cursosDisponibles.length} disponible${cursosDisponibles.length !== 1 ? "s" : ""}`}
            </span>
            <div className="card-hover-indicator">
              <i className="bi bi-arrow-right-circle-fill" aria-hidden="true"></i>
            </div>
          </button>

          <button
            className="dashboard-card clickable-card"
            type="button"
            onClick={() => navigate("/subir-evidencias")}
          >
            <div className="card-icon">
              <i className="bi bi-cloud-arrow-up-fill" aria-hidden="true"></i>
            </div>
            <h4>Subir Evidencias</h4>
            <p>Carga tus soportes y documentos de cumplimiento</p>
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
            <p>Administra tu contraseña y preferencias de cuenta</p>
            <div className="card-hover-indicator">
              <i className="bi bi-arrow-right-circle-fill" aria-hidden="true"></i>
            </div>
          </button>
        </div>
      </main>

      <footer className="usuario-footer">Panel ENI © {new Date().getFullYear()}</footer>
    </div>
  );
}