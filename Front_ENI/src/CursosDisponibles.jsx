import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import GetAllCourses from "./services/Cursos/GetAllCourses";
import GetCoursesByArea from "./services/Cursos/GetCoursesByArea";
import GetAllAreas from "./services/Areas/GetAllAreas";
import EnrollCourse from "./services/Inscripciones/EnrollCourse";
import GetUserEnrollments from "./services/Inscripciones/GetUserEnrollments";
import CancelEnrollment from "./services/Inscripciones/CancelEnrollment";
import { abbreviateAreaName } from "./utils/areaLabel";

export default function CursosDisponibles() {
  const parseDateOnlyAsLocal = (value) => {
    if (!value) return null;

    const raw = String(value).trim().slice(0, 10);
    const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      const [, y, m, d] = match;
      return new Date(Number(y), Number(m) - 1, Number(d), 12, 0, 0);
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  const formatDateLocal = (value, locale = "es-ES") => {
    const date = parseDateOnlyAsLocal(value);
    return date ? date.toLocaleDateString(locale) : "N/A";
  };

  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [cursos, setCursos] = useState([]);
  const [inscripciones, setInscripciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [areasMap, setAreasMap] = useState({});
  const [enrolling, setEnrolling] = useState(null);
  const [canceling, setCanceling] = useState(null);

  useEffect(() => {
    const datosUsuario = JSON.parse(localStorage.getItem("usuario"));
    const token = localStorage.getItem("token");

    if (!token || !datosUsuario) {
      navigate("/login");
    } else {
      setUsuario(datosUsuario);
      loadAreas().then(() => loadCursos(datosUsuario));
      loadUserEnrollments();
    }
  }, [navigate]);

  const loadAreas = async () => {
    try {
      const arr = await GetAllAreas();
      if (Array.isArray(arr)) {
        const map = {};
        arr.forEach((a) => {
          const id = String(a.id ?? a.codigo ?? a.codigoArea ?? a.areaId ?? a.area_id ?? "");
          const nombre = a.nombre ?? a.name ?? a.descripcion ?? a.nombreArea ?? "";
          if (id) map[id] = nombre || "";
        });
        setAreasMap(map);
      }
    } catch (err) {
      console.warn("No se pudieron cargar las áreas:", err);
    }
  };

  const loadCursos = async (usuarioParam) => {
    try {
      let data = [];
      const u = usuarioParam || usuario || JSON.parse(localStorage.getItem("usuario"));
      const isAdmin =
        u && ((u.rol && u.rol.toLowerCase() === "admin") || u.rol === "Administrador");

      if (isAdmin) {
        data = await GetAllCourses();
      } else if (u && u.areaId) {
        try {
          data = await GetCoursesByArea(u.areaId);
        } catch (err) {
          console.warn("GetCoursesByArea falló, usando GetAllCourses como fallback:", err);
          data = await GetAllCourses();
          if (Array.isArray(data)) {
            const areaStr = String(u.areaId);
            data = data.filter((c) => {
              return (
                String(c.areaId || "") === areaStr ||
                String(c.area_id || "") === areaStr ||
                String(c.area || "") === areaStr
              );
            });
          } else {
            data = [];
          }
        }
      } else {
        data = await GetAllCourses();
      }
      setCursos(data);
    } catch (error) {
      console.error("Error cargando cursos:", error);
    }
  };

  const loadUserEnrollments = async () => {
    try {
      const data = await GetUserEnrollments();
      setInscripciones(data);
    } catch (error) {
      console.error("Error cargando inscripciones:", error);
    } finally {
      setLoading(false);
    }
  };

  const getAreaName = (curso) => {
    const id = String(curso.areaId ?? curso.area_id ?? curso.area ?? "");
    if (id && areasMap[id]) return abbreviateAreaName(areasMap[id]);
    return abbreviateAreaName(curso.areaNombre || curso.areaName || curso.nombreArea || "Sin área");
  };

  const handleEnroll = async (courseId) => {
    const tieneInscripcionActiva = inscripciones.some(
      (inscripcion) => inscripcion.estado === "activo"
    );

    if (tieneInscripcionActiva) {
      alert("Ya tienes un curso activo. Solo puedes inscribirte a uno a la vez.");
      return;
    }

    setEnrolling(courseId);
    try {
      await EnrollCourse(courseId);
      alert("¡Te has inscrito exitosamente al curso!");
      await loadUserEnrollments();
      await loadCursos(usuario);
    } catch (error) {
      console.error("Error inscribiéndose al curso:", error);
      let mensaje = error.message || "Error al inscribirse al curso. Inténtalo de nuevo.";

      if (error?.code === "ENROLLMENT_COOLDOWN") {
        mensaje = `No puedes inscribirte todavía. ${error.message}`;
      }

      alert(mensaje);
    } finally {
      setEnrolling(null);
    }
  };

  const isEnrolled = (courseId) => {
    return inscripciones.some(
      (inscripcion) => inscripcion.curso_id === courseId && inscripcion.estado === "activo"
    );
  };

  const getEnrollmentByCourse = (courseId) => {
    return inscripciones.find((inscripcion) => inscripcion.curso_id === courseId);
  };

  const getActiveEnrollmentByCourse = (courseId) => {
    return inscripciones.find(
      (inscripcion) => inscripcion.curso_id === courseId && inscripcion.estado === "activo"
    );
  };

  const handleCancelEnrollment = async (enrollmentId) => {
    setCanceling(enrollmentId);
    try {
      await CancelEnrollment(enrollmentId);
      alert("Inscripción cancelada correctamente.");
      await loadUserEnrollments();
      await loadCursos(usuario);
    } catch (error) {
      console.error("Error cancelando inscripción:", error);
      alert(error.message || "No se pudo cancelar la inscripción.");
    } finally {
      setCanceling(null);
    }
  };

  const tieneInscripcionActivaFormador = inscripciones.some(
    (inscripcion) => inscripcion.estado === "activo"
  );

  if (!usuario) return <p className="loading-text">Cargando...</p>;

  return (
    <div className="cursos-disponibles-container">
      <header className="cursos-disponibles-header">
        <div className="header-top">
          <div>
            <h2>
              <i className="bi bi-mortarboard-fill emoji-bounce" aria-hidden="true"></i> Cursos Disponibles -{" "}
              {usuario.nombre}
            </h2>
            <p className="cursos-disponibles-subtitle">
              Explora la oferta formativa habilitada y gestiona tu inscripción activa
            </p>
          </div>
          <div className="header-buttons">
            <button
              type="button"
              className="btn-panel"
              onClick={() => navigate("/usuario")}
            >
              <i className="bi bi-house-door-fill" aria-hidden="true"></i> Panel de Usuario
            </button>
          </div>
        </div>
      </header>

      <main className="cursos-disponibles-main">
        <div className="welcome-section">
          <h3>
            <i className="bi bi-journal-bookmark-fill" aria-hidden="true"></i> Catálogo de Formación
          </h3>
          <p>Encuentra el curso ideal para tu red y comienza tu proceso formativo</p>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Cargando cursos...</p>
          </div>
        ) : cursos.length === 0 ? (
          <div className="no-cursos">
            <h4>
              <i className="bi bi-inbox" aria-hidden="true"></i> No hay cursos disponibles
            </h4>
            <p>Por el momento no se encuentran cursos activos para tu área.</p>
          </div>
        ) : (
          <div className="cursos-grid">
            {cursos.map((curso) => {
              const enrolled = isEnrolled(curso.id);
              const enrollment = getEnrollmentByCourse(curso.id);
              const activeEnrollment = getActiveEnrollmentByCourse(curso.id);
              const bloquearNuevaInscripcion = !enrolled && tieneInscripcionActivaFormador;
              const puedeReinscribirse = enrollment && enrollment.estado !== "activo";
              const inscripcionesCerradas = curso.inscripcionesAbiertas === false;
              const cupoLleno = curso.maxPersonas && curso.inscritosActivos >= curso.maxPersonas;
              const fechaCierre = parseDateOnlyAsLocal(curso.fechaCierreInscripcion);
              const fechaPasada = fechaCierre && fechaCierre < new Date();
              const nivelClass = String(curso.nivel || "").toLowerCase();

              return (
                <div key={curso.id} className="curso-card">
                  <div className="curso-header">
                    <h4>{curso.nombre}</h4>
                    <span className={`nivel-badge nivel-${nivelClass}`}>
                      {curso.nivel}
                    </span>
                  </div>

                  <div className="curso-body">
                    <p className="descripcion">{curso.descripcion}</p>
                    <div className="curso-info">
                      <span className="curso-info-item">
                        <i className="bi bi-tag-fill" aria-hidden="true"></i>
                        <strong>Categoría:</strong> {curso.categoria}
                      </span>
                      <span className="curso-info-item">
                        <i className="bi bi-clock-fill" aria-hidden="true"></i>
                        <strong>Duración:</strong> {curso.duracion} horas
                      </span>
                      <span className="curso-info-item">
                        <i className="bi bi-diagram-3-fill" aria-hidden="true"></i>
                        <strong>Área:</strong> {getAreaName(curso)}
                      </span>
                      {curso.maxPersonas && (
                        <span className="curso-info-item">
                          <i className="bi bi-people-fill" aria-hidden="true"></i>
                          <strong>Cupos:</strong> {curso.inscritosActivos || 0} / {curso.maxPersonas}
                          {cupoLleno && (
                            <span className="curso-alerta-badge">
                              <i className="bi bi-exclamation-circle-fill" aria-hidden="true"></i> Lleno
                            </span>
                          )}
                        </span>
                      )}
                      {curso.fechaCierreInscripcion && (
                        <span className="curso-info-item">
                          <i className="bi bi-calendar-event" aria-hidden="true"></i>
                          <strong>Cierre:</strong> {formatDateLocal(curso.fechaCierreInscripcion, "es-ES")}
                          {fechaPasada && (
                            <span className="curso-alerta-badge">
                              <i className="bi bi-exclamation-circle-fill" aria-hidden="true"></i> Cerrado
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="curso-actions">
                    {enrolled ? (
                      <div className="enrolled-status">
                        <span className="enrolled-text">
                          <i className="bi bi-check-circle-fill" aria-hidden="true"></i>{" "}
                          {activeEnrollment ? "Inscrito actualmente" : "Inscripción cancelada"}
                        </span>
                        {activeEnrollment && (
                          <button
                            type="button"
                            className="notificacion-btn-danger"
                            onClick={() => handleCancelEnrollment(activeEnrollment.id)}
                            disabled={canceling === activeEnrollment.id}
                          >
                            <i className="bi bi-x-circle-fill" aria-hidden="true"></i>
                            {canceling === activeEnrollment.id
                              ? "Cancelando..."
                              : "Cancelar inscripción"}
                          </button>
                        )}
                      </div>
                    ) : puedeReinscribirse ? (
                      <button
                        type="button"
                        className="btn-inscribirse"
                        onClick={() => handleEnroll(curso.id)}
                        disabled={
                          Boolean(enrolling) || bloquearNuevaInscripcion || inscripcionesCerradas
                        }
                      >
                        <i className="bi bi-arrow-repeat" aria-hidden="true"></i>{" "}
                        {Boolean(enrolling)
                          ? "Inscribiendo..."
                          : inscripcionesCerradas
                            ? cupoLleno
                              ? "Cupo lleno"
                              : "Inscripciones cerradas"
                            : bloquearNuevaInscripcion
                              ? "Ya tienes un curso activo"
                              : "Volver a inscribirme"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn-inscribirse"
                        onClick={() => handleEnroll(curso.id)}
                        disabled={
                          Boolean(enrolling) || bloquearNuevaInscripcion || inscripcionesCerradas
                        }
                      >
                        <i className="bi bi-plus-circle-fill" aria-hidden="true"></i>{" "}
                        {Boolean(enrolling)
                          ? "Inscribiendo..."
                          : inscripcionesCerradas
                            ? cupoLleno
                              ? "Cupo lleno"
                              : "Inscripciones cerradas"
                            : bloquearNuevaInscripcion
                              ? "Ya tienes un curso activo"
                              : "Inscribirme"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Sección de cursos inscritos */}
        {inscripciones.length > 0 && (
          <div className="mis-cursos-section">
            <h3>
              <i className="bi bi-journal-check" aria-hidden="true"></i> Mis Cursos Inscritos
            </h3>
            <div className="inscripciones-list">
              {inscripciones.map((inscripcion) => {
                const curso = cursos.find((c) => c.id === inscripcion.curso_id);
                if (!curso) return null;

                return (
                  <div key={inscripcion.id} className="inscripcion-item">
                    <div className="inscripcion-info">
                      <h5>{curso.nombre}</h5>
                      <p>{curso.descripcion}</p>
                      <small className="inscripcion-fecha">
                        <i className="bi bi-calendar3" aria-hidden="true"></i> Inscrito el:{" "}
                        {new Date(inscripcion.fecha_inscripcion).toLocaleDateString()}
                      </small>
                    </div>
                    <div className="inscripcion-status">
                      <span
                        className={
                          inscripcion.estado === "activo" ? "status-active" : "status-cancelled"
                        }
                      >
                        {inscripcion.estado === "activo" ? "Activo" : "Cancelado"}
                      </span>
                      {inscripcion.estado === "activo" && (
                        <button
                          type="button"
                          className="notificacion-btn-danger"
                          onClick={() => handleCancelEnrollment(inscripcion.id)}
                          disabled={canceling === inscripcion.id}
                        >
                          <i className="bi bi-x-circle-fill" aria-hidden="true"></i>
                          {canceling === inscripcion.id
                            ? "Cancelando..."
                            : "Cancelar inscripción"}
                        </button>
                      )}
                      {inscripcion.estado !== "activo" && (
                        <button
                          type="button"
                          className="btn-inscribirse"
                          onClick={() => handleEnroll(inscripcion.curso_id)}
                          disabled={Boolean(enrolling) || tieneInscripcionActivaFormador}
                        >
                          <i className="bi bi-arrow-repeat" aria-hidden="true"></i>
                          {Boolean(enrolling)
                            ? "Inscribiendo..."
                            : tieneInscripcionActivaFormador
                              ? "Ya tienes un curso activo"
                              : "Volver a inscribirme"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}