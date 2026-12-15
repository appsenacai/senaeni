import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { abbreviateAreaName } from "../../utils/areaLabel";

const MonitoriaCard = ({ formador, onMarcarEvidenciasLeidas }) => {
  const navigate = useNavigate();
  const [marcando, setMarcando] = useState(false);

  const getStatusLabel = (estado) => {
    switch (estado) {
      case "pendiente":
        return "Pendiente";
      case "pendiente-revision":
        return "En Revisión";
      case "rechazado":
        return "Rechazado";
      case "al-dia":
        return "Al día";
      default:
        return "Desconocido";
    }
  };

  const getCardClass = (estado) => {
    switch (estado) {
      case "pendiente":
        return "card-pendiente";
      case "pendiente-revision":
        return "card-revision";
      case "rechazado":
        return "card-rechazado";
      default:
        return "card-ok";
    }
  };

  const handleMarcarLeidas = async () => {
    if (!onMarcarEvidenciasLeidas) return;
    setMarcando(true);
    try {
      await onMarcarEvidenciasLeidas();
    } finally {
      setMarcando(false);
    }
  };

  return (
    <div className={`monitoria-card ${getCardClass(formador.estado)}`}>
      <div className="card-header">
        <div className="formador-avatar">
          {formador.nombre?.charAt(0).toUpperCase()}
        </div>
        <div className="formador-info">
          <h3>
            {formador.nombre} {formador.apellido}
          </h3>
          <p className="formador-email">{formador.email}</p>
        </div>
        <div className="monitoria-status-stack">
          <span className={`monitoria-status-pill monitoria-status-pill--${formador.estado}`}>
            {getStatusLabel(formador.estado)}
          </span>
        </div>
      </div>

      <div className="card-body">
        <div className="info-row">
          <span className="label">
            <i className="bi bi-geo-alt-fill" aria-hidden="true"></i> Área:
          </span>
          <span className="value">
            {abbreviateAreaName(formador.areaNombre || formador.areaCodigo || `Área ${formador.areaId}`)}
          </span>
        </div>

        <div className="info-row">
          <span className="label">
            <i className="bi bi-journal-bookmark-fill" aria-hidden="true"></i> Cursos asignados:
          </span>
          <span className="value">{formador.cursosAsignados ?? 0}</span>
        </div>

        <div className="info-row">
          <span className="label">
            <i className="bi bi-paperclip" aria-hidden="true"></i> Total evidencias:
          </span>
          <span className="value">{formador.totalEvidencias}</span>
        </div>

        <div className="info-row">
          <span className="label">
            <i className="bi bi-calendar-check-fill" aria-hidden="true"></i> Evidencias este mes:
          </span>
          <span className={`value ${formador.evidenciasEsteMes === 0 ? "alerta" : ""}`}>
            {formador.evidenciasEsteMes}
          </span>
        </div>

        {formador.estado === "pendiente" && formador.diasSinEvidencia !== null && (
          <div className="info-row alerta">
            <span className="label">
              <i className="bi bi-hourglass-split" aria-hidden="true"></i> Días en deuda:
            </span>
            <span className="value">{formador.diasSinEvidencia} días</span>
          </div>
        )}

        {formador.evidenciasPendientes > 0 && (
          <div className="info-row pendiente">
            <span className="label">
              <i className="bi bi-clock-history" aria-hidden="true"></i> Pendientes de revisión:
            </span>
            <span className="value">{formador.evidenciasPendientes}</span>
          </div>
        )}

        {formador.evidenciasRechazadas > 0 && (
          <div className="info-row rechazado">
            <span className="label">
              <i className="bi bi-x-circle-fill" aria-hidden="true"></i> Evidencias rechazadas:
            </span>
            <span className="value">{formador.evidenciasRechazadas}</span>
          </div>
        )}
      </div>

      <div className="card-footer">
        {formador.estado === "pendiente-revision" && formador.evidenciasPendientes > 0 && (
          <button
            className="btn-guardar"
            onClick={handleMarcarLeidas}
            disabled={marcando}
            type="button"
            title="Marcar evidencias como revisadas y cambiar estado a Al día"
          >
            <i
              className={`bi ${marcando ? "bi-hourglass-split" : "bi-check-circle-fill"}`}
              aria-hidden="true"
            ></i>
            {marcando ? "Procesando..." : "Aprobar evidencias"}
          </button>
        )}
        <button
          className="btn-detalle"
          onClick={() => navigate(`/detalles-formador/${formador.id}`)}
          type="button"
        >
          <i className="bi bi-eye-fill" aria-hidden="true"></i> Ver detalles
        </button>
      </div>
    </div>
  );
};

export default MonitoriaCard;