import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import BulkUploadCoursesService from "../../services/Cursos/BulkUploadCourses";
import "../../styles/pages/cursos/BulkUploadCourses.css";

export default function BulkUploadCourses() {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState(null);
  const [notifyUsers, setNotifyUsers] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [estado, setEstado] = useState(null); // { tipo: 'ok' | 'warn' | 'error', texto: string }
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0] || null);
    setEstado(null);
    setDetails(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedFile) {
      setEstado({
        tipo: "warn",
        texto: "Selecciona un archivo primero (.xlsx, .xls o .csv)",
      });
      return;
    }

    if (notifyUsers) {
      const confirmed = window.confirm(
        "Se enviarán notificaciones a los usuarios vinculados por red de conocimiento. ¿Deseas continuar?"
      );
      if (!confirmed) {
        return;
      }
    }

    setLoading(true);
    setEstado(null);
    try {
      const result = await BulkUploadCoursesService(selectedFile, {
        notifyUsers,
        notificationMessage,
      });

      if (result) {
        setEstado({
          tipo: "ok",
          texto: result.mensaje || "Importación completada",
        });
        setDetails(result.detalles || null);
      }
    } catch (error) {
      console.error(error);
      setEstado({
        tipo: "error",
        texto: error.message || "Error al enviar archivo",
      });
      setDetails(error.detalles || null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <div className="admin-top">
          <div className="admin-welcome">
            <h2 className="welcome-text">
              <i className="bi bi-journal-arrow-up emoji-bounce" aria-hidden="true"></i> Carga
              masiva de cursos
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
              className="btn-panel"
              onClick={() => navigate("/admin")}
              type="button"
            >
              <i className="bi bi-house-door-fill" aria-hidden="true"></i> Panel de Usuario
            </button>
            <button
              className="btn-anim btn-notificacion"
              onClick={() => navigate("/gestion-cursos")}
              type="button"
            >
              <i className="bi bi-arrow-left" aria-hidden="true"></i>
              <span>Volver a Gestión</span>
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="bulk-card">
          <div className="bulk-card-header">
            <h3>
              <i className="bi bi-file-earmark-spreadsheet-fill" aria-hidden="true"></i> Importar
              cursos desde Excel
            </h3>
            <p className="bulk-card-subtitle">
              Importa cursos desde Excel, asigna usuarios por red de conocimiento y valida
              evidencia.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="bulk-form">
            <div className="form-group">
              <label htmlFor="file">
                <i className="bi bi-filetype-xlsx" aria-hidden="true"></i> Archivo (.xlsx, .xls,
                .csv)
              </label>
              <input
                type="file"
                id="file"
                className="input-control"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
              />
            </div>

            {selectedFile && (
              <span className="bulk-file-selected">
                <i className="bi bi-file-earmark-check-fill" aria-hidden="true"></i>
                {selectedFile.name}
              </span>
            )}

            <label className="bulk-checkbox-box">
              <input
                type="checkbox"
                checked={notifyUsers}
                onChange={(event) => setNotifyUsers(event.target.checked)}
              />
              <span>
                <i className="bi bi-bell-fill" aria-hidden="true"></i> Notificar a los usuarios
                vinculados a los cursos importados
              </span>
            </label>

            <div className="form-group">
              <label htmlFor="notificationMessage">
                <i className="bi bi-chat-left-text-fill" aria-hidden="true"></i> Mensaje de
                notificación (opcional)
              </label>
              <textarea
                id="notificationMessage"
                className="input-control textarea-control"
                rows="4"
                value={notificationMessage}
                onChange={(event) => setNotificationMessage(event.target.value)}
                placeholder="Escribe el mensaje opcional que recibirán los usuarios..."
              />
            </div>

            <div className="bulk-form-actions">
              <button type="submit" className="btn-anim" disabled={loading}>
                <i className="bi bi-cloud-arrow-up-fill" aria-hidden="true"></i>
                <span>{loading ? "Importando..." : "Subir cursos"}</span>
              </button>
            </div>
          </form>

          {estado && (
            <p className={`notificacion-estado notificacion-estado--${estado.tipo}`}>
              <i
                className={`bi ${
                  estado.tipo === "ok"
                    ? "bi-check-circle-fill"
                    : estado.tipo === "error"
                      ? "bi-x-circle-fill"
                      : "bi-exclamation-triangle-fill"
                }`}
                aria-hidden="true"
              ></i>
              <span>{estado.texto}</span>
            </p>
          )}
        </div>

        {details && (
          <div className="bulk-card bulk-card--wide">
            <div className="bulk-card-header">
              <h3>
                <i className="bi bi-clipboard2-data-fill" aria-hidden="true"></i> Resumen de la
                importación
              </h3>
              <p className="bulk-card-subtitle">
                Resultados de creación, actualización, vinculación de formadores y estado de
                evidencias.
              </p>
            </div>

            <div className="bulk-stats-grid">
              <div className="bulk-stat-item bulk-stat-item--ok">
                <span className="bulk-stat-number">{details.cursosCreados || 0}</span>
                <span className="bulk-stat-label">Cursos creados</span>
              </div>
              <div className="bulk-stat-item">
                <span className="bulk-stat-number">{details.cursosActualizados || 0}</span>
                <span className="bulk-stat-label">Actualizados</span>
              </div>
              <div className="bulk-stat-item bulk-stat-item--ok">
                <span className="bulk-stat-number">{details.usuariosVinculados || 0}</span>
                <span className="bulk-stat-label">Usuarios vinculados</span>
              </div>
              <div className="bulk-stat-item bulk-stat-item--ok">
                <span className="bulk-stat-number">{details.notificacionesEnviadas || 0}</span>
                <span className="bulk-stat-label">Notificaciones</span>
              </div>
              <div className="bulk-stat-item bulk-stat-item--warn">
                <span className="bulk-stat-number">{details.filasOmitidas || 0}</span>
                <span className="bulk-stat-label">Filas omitidas</span>
              </div>
            </div>

            {Array.isArray(details.encabezadosDetectados) &&
              details.encabezadosDetectados.length > 0 && (
                <div className="bulk-headers-box">
                  <strong>
                    <i className="bi bi-table" aria-hidden="true"></i> Encabezados detectados:{" "}
                  </strong>
                  {details.encabezadosDetectados.join(" | ")}
                </div>
              )}

            {Array.isArray(details.advertencias) && details.advertencias.length > 0 && (
              <div className="bulk-list-section">
                <div className="bulk-list-title bulk-list-title--warn">
                  <i className="bi bi-exclamation-triangle-fill" aria-hidden="true"></i>{" "}
                  Advertencias
                </div>
                <ul className="bulk-results-list">
                  {details.advertencias.slice(0, 10).map((warning, index) => (
                    <li
                      key={`warning-${index}`}
                      className="bulk-results-item bulk-results-item--warn"
                    >
                      {warning}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(details.errores) && details.errores.length > 0 && (
              <div className="bulk-list-section">
                <div className="bulk-list-title bulk-list-title--error">
                  <i className="bi bi-exclamation-octagon-fill" aria-hidden="true"></i> Errores
                </div>
                <ul className="bulk-results-list">
                  {details.errores.slice(0, 10).map((error, index) => (
                    <li
                      key={`error-${index}`}
                      className="bulk-results-item bulk-results-item--error"
                    >
                      {error}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(details.cursos) && details.cursos.length > 0 && (
              <div className="bulk-list-section">
                <div className="bulk-list-title">
                  <i className="bi bi-journal-bookmark-fill" aria-hidden="true"></i> Resumen por
                  curso
                </div>
                <div className="bulk-cursos-grid">
                  {details.cursos.map((curso) => (
                    <div
                      key={`${curso.id}-${curso.codigoCapacitacion || curso.nombre}`}
                      className="bulk-curso-item"
                    >
                      <h4 className="bulk-curso-title">{curso.nombre}</h4>
                      <p className="bulk-curso-meta">
                        <strong>Código:</strong> {curso.codigoCapacitacion || "Sin código"}
                      </p>
                      <p className="bulk-curso-meta">
                        <strong>Red:</strong> {curso.redConocimiento || "Sin red"}
                      </p>
                      <p className="bulk-curso-meta">
                        <strong>Usuarios asignados:</strong> {curso.usuariosAsignados || 0}
                      </p>

                      {curso.evidencia?.resumen && (
                        <div className="bulk-evidencia-pills">
                          <span className="bulk-evidencia-pill bulk-evidencia-pill--ok">
                            Cumplió: {curso.evidencia.resumen.cumplio || 0}
                          </span>
                          <span className="bulk-evidencia-pill bulk-evidencia-pill--warn">
                            Pendiente: {curso.evidencia.resumen.pendiente || 0}
                          </span>
                          <span className="bulk-evidencia-pill bulk-evidencia-pill--info">
                            Revisión: {curso.evidencia.resumen.pendienteRevision || 0}
                          </span>
                          <span className="bulk-evidencia-pill bulk-evidencia-pill--danger">
                            Rechazada: {curso.evidencia.resumen.rechazada || 0}
                          </span>
                          <span className="bulk-evidencia-pill">
                            Vigente: {curso.evidencia.resumen.cursoVigente || 0}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="admin-footer">Panel ENI © {new Date().getFullYear()}</footer>
    </div>
  );
}