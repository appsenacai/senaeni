import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import BulkUploadUsers from "../../services/Usuarios/BulkUploadUsers";
import "../../styles/pages/admin/BulkUpload.css";

export default function BulkUpload() {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState(null);
  const [estado, setEstado] = useState(null); // { tipo: 'ok' | 'warn' | 'error', texto: string }
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
    setEstado(null);
    setDetails(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setEstado({
        tipo: "warn",
        texto: "Selecciona un archivo primero (.xlsx, .xls o .csv)",
      });
      return;
    }
    setLoading(true);
    setEstado(null);
    try {
      const result = await BulkUploadUsers(selectedFile);
      if (result) {
        setEstado({
          tipo: "ok",
          texto: result.mensaje || "Importación completada",
        });
        setDetails(result.detalles || null);
      }
    } catch (err) {
      console.error(err);
      setEstado({
        tipo: "error",
        texto: err.message || "Error al enviar archivo",
      });
      setDetails(err.detalles || null);
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    navigate("/gestion-usuarios");
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <div className="admin-top">
          <div className="admin-welcome">
            <h2 className="welcome-text">
              <i className="bi bi-file-earmark-spreadsheet-fill emoji-bounce" aria-hidden="true"></i>{" "}
              Carga masiva de usuarios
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
              onClick={goBack}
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
              <i className="bi bi-cloud-arrow-up-fill" aria-hidden="true"></i> Importar listado de
              formadores
            </h3>
            <p className="bulk-card-subtitle">
              Sube una hoja de cálculo para crear o actualizar usuarios y vincularlos
              automáticamente a sus cursos.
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

            <div className="bulk-form-actions">
              <button type="submit" className="btn-anim" disabled={loading}>
                <i className="bi bi-upload" aria-hidden="true"></i>
                <span>{loading ? "Enviando..." : "Subir archivo"}</span>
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
          <div className="bulk-card">
            <div className="bulk-card-header">
              <h3>
                <i className="bi bi-clipboard2-data-fill" aria-hidden="true"></i> Resumen de la
                importación
              </h3>
              <p className="bulk-card-subtitle">
                Detalle de registros procesados, vinculaciones e incidencias detectadas.
              </p>
            </div>

            <div className="bulk-stats-grid">
              <div className="bulk-stat-item bulk-stat-item--ok">
                <span className="bulk-stat-number">{details.usuariosCreados || 0}</span>
                <span className="bulk-stat-label">Usuarios creados</span>
              </div>
              <div className="bulk-stat-item">
                <span className="bulk-stat-number">{details.usuariosReutilizados || 0}</span>
                <span className="bulk-stat-label">Reutilizados</span>
              </div>
              <div className="bulk-stat-item bulk-stat-item--ok">
                <span className="bulk-stat-number">{details.cursosVinculados || 0}</span>
                <span className="bulk-stat-label">Vínculos a cursos</span>
              </div>
              <div className="bulk-stat-item bulk-stat-item--ok">
                <span className="bulk-stat-number">{details.inscripcionesCreadas || 0}</span>
                <span className="bulk-stat-label">Inscripciones</span>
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

            {Array.isArray(details.errores) && details.errores.length > 0 && (
              <div className="bulk-list-section">
                <div className="bulk-list-title bulk-list-title--error">
                  <i className="bi bi-exclamation-octagon-fill" aria-hidden="true"></i> Primeros
                  errores
                </div>
                <ul className="bulk-results-list">
                  {details.errores.slice(0, 10).map((error, index) => (
                    <li key={index} className="bulk-results-item bulk-results-item--error">
                      {error}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(details.resultados) && details.resultados.length > 0 && (
              <div className="bulk-list-section">
                <div className="bulk-list-title">
                  <i className="bi bi-person-lines-fill" aria-hidden="true"></i> Resultado por
                  usuario
                </div>
                <ul className="bulk-results-list">
                  {details.resultados.slice(0, 25).map((item, index) => (
                    <li key={index} className="bulk-results-item">
                      <strong>Fila {item.fila}:</strong> {item.nombre} {item.apellido} —{" "}
                      {item.estadoUsuario === "creado" ? "creado" : "ya existía"}
                      {item.cursoAsignado
                        ? ` • asignado a ${item.cursoAsignado.nombre}`
                        : " • sin curso vinculado"}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="admin-footer">Panel ENI © {new Date().getFullYear()}</footer>
    </div>
  );
}