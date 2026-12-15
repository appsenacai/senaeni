import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiUrl } from "./config/api";
import { abbreviateAreaName } from "./utils/areaLabel";

export default function DetallesFormador() {
  const { formadorId } = useParams();
  const navigate = useNavigate();
  const [formador, setFormador] = useState(null);
  const [cursos, setCursos] = useState([]);
  const [evidencias, setEvidencias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const parseJsonSafe = async (res) => {
    const text = await res.text();
    try {
      return text ? JSON.parse(text) : {};
    } catch {
      throw new Error("Respuesta inválida del servidor. Verifica que el backend esté activo.");
    }
  };

  const normalizarLista = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.usuarios)) return payload.usuarios;
    if (Array.isArray(payload?.results)) return payload.results;
    return [];
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    } else {
      cargarDatos();
    }
  }, [formadorId, navigate]);

  const cargarDatos = async () => {
    const token = localStorage.getItem("token");
    setCargando(true);
    setError(null);

    try {
      const resUsuarios = await fetch(apiUrl("/api/usuarios"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const dataUsuarios = await parseJsonSafe(resUsuarios);
      if (!resUsuarios.ok) {
        throw new Error(dataUsuarios?.mensaje || "No se pudo cargar la lista de usuarios");
      }

      const usuarios = normalizarLista(dataUsuarios);
      const formadorEncontrado = usuarios.find(
        (u) => Number(u.id) === Number(formadorId)
      );

      if (!formadorEncontrado) {
        throw new Error("No se encontró el formador seleccionado");
      }

      setFormador(formadorEncontrado);

      const resCursos = await fetch(apiUrl("/api/cursos"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const dataCursos = await parseJsonSafe(resCursos);
      if (!resCursos.ok) {
        throw new Error(dataCursos?.mensaje || "No se pudieron cargar los cursos");
      }

      const cursosList = normalizarLista(dataCursos);
      const cursosFormador = cursosList.filter(
        (c) => Number(c.areaId) === Number(formadorEncontrado.areaId)
      );
      setCursos(cursosFormador);

      const resEvidencias = await fetch(apiUrl("/api/archivos"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const dataEvidencias = await parseJsonSafe(resEvidencias);
      if (!resEvidencias.ok) {
        throw new Error(dataEvidencias?.message || "No se pudieron cargar las evidencias");
      }

      const evidenciasList = normalizarLista(dataEvidencias);
      const evidenciasFormador = evidenciasList.filter(
        (e) => Number(e.usuarioId) === Number(formadorId)
      );
      setEvidencias(evidenciasFormador);
    } catch (err) {
      console.error("Error al cargar datos:", err);
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const obtenerNombreArea = (areaId) => {
    const areas = {
      1: "Tecnología",
      2: "Recursos Humanos",
      3: "Finanzas",
      4: "Marketing",
      5: "Operaciones",
    };
    return abbreviateAreaName(areas[areaId] || `Área ${areaId}`);
  };

  const obtenerEstadoBadge = (estado) => {
    const estilos = {
      pendiente: {
        texto: "Pendiente",
        clase: "pill-estado--warning",
        icono: "bi-hourglass-split",
      },
      aprobado: {
        texto: "Aprobado",
        clase: "pill-estado--ok",
        icono: "bi-check-circle-fill",
      },
      rechazado: {
        texto: "Rechazado",
        clase: "pill-estado--danger",
        icono: "bi-x-circle-fill",
      },
    };
    return (
      estilos[estado] || {
        texto: estado || "Sin estado",
        clase: "pill-estado--neutral",
        icono: "bi-info-circle-fill",
      }
    );
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "No disponible";
    const d = new Date(fecha);
    if (Number.isNaN(d.getTime())) return "No disponible";
    return d.toLocaleDateString("es-CO", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (cargando) {
    return (
      <div className="detalles-container">
        <div className="detalles-state-card">
          <div className="loading-spinner"></div>
          <p className="detalles-state-text">Cargando información del formador...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="detalles-container">
        <div className="detalles-state-card detalles-state-card--error">
          <p className="detalles-state-text detalles-state-text--error">
            <i className="bi bi-exclamation-triangle-fill" aria-hidden="true"></i>
            <span>Error: {error}</span>
          </p>
          <button
            type="button"
            onClick={() => navigate("/monitoria")}
            className="btn-volver"
          >
            <i className="bi bi-arrow-left" aria-hidden="true"></i> Volver a Monitoría
          </button>
        </div>
      </div>
    );
  }

  if (!formador) {
    return (
      <div className="detalles-container">
        <div className="detalles-state-card">
          <p className="detalles-state-text">
            <i className="bi bi-person-x-fill" aria-hidden="true"></i>
            <span>Formador no encontrado</span>
          </p>
          <button
            type="button"
            onClick={() => navigate("/monitoria")}
            className="btn-volver"
          >
            <i className="bi bi-arrow-left" aria-hidden="true"></i> Volver a Monitoría
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="detalles-container">
      <header className="detalles-header">
        <div className="detalles-header-title">
          <h1>
            <i className="bi bi-person-badge-fill" aria-hidden="true"></i> Detalles del Formador
          </h1>
          <p className="detalles-subtitle">
            Ficha individual de cumplimiento, cursos asignados y evidencias cargadas
          </p>
        </div>
        <button
          type="button"
          className="btn-volver"
          onClick={() => navigate("/monitoria")}
        >
          <i className="bi bi-arrow-left" aria-hidden="true"></i> Volver a Monitoría
        </button>
      </header>

      {/* Sección de Información General */}
      <section className="detalles-section info-formador">
        <div className="info-header">
          <div className="formador-avatar-grande">
            {formador.nombre?.charAt(0).toUpperCase()}
          </div>
          <div className="formador-info-main">
            <h2>
              {formador.nombre} {formador.apellido}
            </h2>
            <p className="formador-email">{formador.email}</p>
            <p className="formador-cedula">
              <i className="bi bi-person-vcard-fill" aria-hidden="true"></i> Cédula:{" "}
              {formador.cedula || "No registrada"}
            </p>
          </div>
        </div>

        <div className="info-grid">
          <div className="info-card">
            <span className="label">
              <i className="bi bi-diagram-3-fill" aria-hidden="true"></i> Área
            </span>
            <span className="value">{obtenerNombreArea(formador.areaId)}</span>
          </div>
          <div className="info-card">
            <span className="label">
              <i className="bi bi-telephone-fill" aria-hidden="true"></i> Teléfono
            </span>
            <span className="value">{formador.telefono || "No registrado"}</span>
          </div>
          <div className="info-card">
            <span className="label">
              <i className="bi bi-mortarboard-fill" aria-hidden="true"></i> Rol
            </span>
            <span className="value">{formador.rol}</span>
          </div>
          <div className="info-card">
            <span className="label">
              <i className="bi bi-calendar3" aria-hidden="true"></i> Registro
            </span>
            <span className="value">{formatearFecha(formador.fechaRegistro)}</span>
          </div>
        </div>
      </section>

      {/* Sección de Cursos */}
      <section className="detalles-section">
        <h3>
          <i className="bi bi-journal-bookmark-fill" aria-hidden="true"></i> Cursos Asignados (
          {cursos.length})
        </h3>
        {cursos.length === 0 ? (
          <div className="empty-state">
            <p>
              <i className="bi bi-inbox" aria-hidden="true"></i> No hay cursos asignados para este
              formador
            </p>
          </div>
        ) : (
          <div className="cursos-grid">
            {cursos.map((curso) => (
              <div key={curso.id} className="curso-card">
                <h4>{curso.nombre}</h4>
                <p className="curso-descripcion">{curso.descripcion}</p>
                <div className="curso-meta">
                  <span>
                    <i className="bi bi-people-fill" aria-hidden="true"></i> Participantes:{" "}
                    {curso.participantes || 0}
                  </span>
                  <span>
                    <i className="bi bi-clock-fill" aria-hidden="true"></i> Duración:{" "}
                    {curso.duracion || "N/A"} horas
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sección de Evidencias */}
      <section className="detalles-section">
        <h3>
          <i className="bi bi-paperclip" aria-hidden="true"></i> Evidencias Cargadas (
          {evidencias.length})
        </h3>
        {evidencias.length === 0 ? (
          <div className="empty-state">
            <p>
              <i className="bi bi-inbox" aria-hidden="true"></i> No hay evidencias cargadas
            </p>
          </div>
        ) : (
          <div className="evidencias-list">
            {evidencias.map((evidencia) => {
              const badge = obtenerEstadoBadge(evidencia.estado);
              return (
                <div key={evidencia.id} className="evidencia-item">
                  <div className="evidencia-header">
                    <div className="evidencia-nombre">
                      <span className="evidencia-icono">
                        <i className="bi bi-file-earmark-text-fill" aria-hidden="true"></i>
                      </span>
                      <div>
                        <p className="nombre">{evidencia.nombre || "Archivo sin nombre"}</p>
                        <p className="fecha">
                          <i className="bi bi-clock" aria-hidden="true"></i>{" "}
                          {formatearFecha(evidencia.fechaCarga)}
                        </p>
                      </div>
                    </div>
                    <span className={`evidencia-badge ${badge.clase}`}>
                      <i className={`bi ${badge.icono}`} aria-hidden="true"></i>
                      <span>{badge.texto}</span>
                    </span>
                  </div>
                  {evidencia.comentarios && (
                    <div className="evidencia-comentarios">
                      <p>
                        <strong>Comentario:</strong> {evidencia.comentarios}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Resumen Estadístico */}
      <section className="detalles-section">
        <h3>
          <i className="bi bi-bar-chart-line-fill" aria-hidden="true"></i> Resumen de Estadísticas
        </h3>
        <div className="detalles-stats-grid">
          <div className="detalles-stat-card">
            <span className="stat-number">{evidencias.length}</span>
            <span className="stat-label">Total de Evidencias</span>
          </div>
          <div className="detalles-stat-card aprobado">
            <span className="stat-number">
              {evidencias.filter((e) => e.estado === "aprobado").length}
            </span>
            <span className="stat-label">Aprobadas</span>
          </div>
          <div className="detalles-stat-card pendiente">
            <span className="stat-number">
              {evidencias.filter((e) => e.estado === "pendiente").length}
            </span>
            <span className="stat-label">Pendientes</span>
          </div>
          <div className="detalles-stat-card rechazado">
            <span className="stat-number">
              {evidencias.filter((e) => e.estado === "rechazado").length}
            </span>
            <span className="stat-label">Rechazadas</span>
          </div>
        </div>
      </section>
    </div>
  );
}