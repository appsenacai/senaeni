import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "../../config/api";
import "../../styles/pages/usuario/SubirEvidencias.css";

const DRIVE_EVIDENCIAS_URL =
  "https://drive.google.com/drive/u/0/folders/1Bx5FZ7aEECGqisCFeeNcozHSjJz5P-IV";

export default function SubirEvidencias() {
  const navigate = useNavigate();
  const [estado, setEstado] = useState(null); // { tipo: 'ok' | 'error', texto: string }
  const [enviando, setEnviando] = useState(false);

  const [formulario, setFormulario] = useState({
    documento: "",
    nombre: "",
    codRegional: "",
    regional: "",
    codCentro: "",
    centroFormacion: "",
    descripcion: "",
  });

  useEffect(() => {
    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

    if (!usuario.documento || !usuario.nombre) {
      const token = localStorage.getItem("token");
      fetch(apiUrl("/api/usuarios/perfil"), {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.documento || data.id) {
            const usuarioActualizado = {
              ...data,
              regionalNor: data.regionalNombre,
              centroForm: data.centroFormacionId,
              centroNoml: data.centroNombre,
            };
            localStorage.setItem("usuario", JSON.stringify(usuarioActualizado));
            cargarFormulario(usuarioActualizado);
          }
        })
        .catch((error) => console.error("Error al obtener perfil:", error));
    } else {
      cargarFormulario(usuario);
    }
  }, []);

  const cargarFormulario = (usuario) => {
    const regionalNom = usuario.regionalNombre || usuario.regionalNor || "";
    const centroId = usuario.centroFormacionId || usuario.centroForm || "";
    const centroNom = usuario.centroNombre || usuario.centroNoml || "";

    setFormulario({
      documento: usuario.documento || "",
      nombre: usuario.nombre || "",
      codRegional: usuario.regionalId || "",
      regional: regionalNom,
      codCentro: centroId,
      centroFormacion: centroNom,
      descripcion: "",
    });
  };

  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

  if (usuario.rol === "Administrador") {
    return (
      <div className="notificacion-page">
        <div className="notificacion-card">
          <h2 className="notificacion-title">
            <i className="bi bi-cloud-arrow-up-fill" aria-hidden="true"></i> Reporte de Evidencias
          </h2>
          <p className="notificacion-subtitle">
            Los administradores no diligencian reportes de evidencias.
          </p>
          <button
            type="button"
            className="btn-panel"
            onClick={() => navigate("/administrador")}
          >
            <i className="bi bi-house-door-fill" aria-hidden="true"></i> Panel de Usuario
          </button>
        </div>
      </div>
    );
  }

  const enviarReporte = async () => {
    const token = localStorage.getItem("token");

    setEnviando(true);
    setEstado(null);

    try {
      const res = await fetch(apiUrl("/api/usuarios/reportes"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formulario),
      });

      const data = await res.json();

      if (res.ok) {
        setEstado({
          tipo: "ok",
          texto: data.mensaje || "Reporte enviado correctamente",
        });
        setFormulario((prev) => ({
          ...prev,
          descripcion: "",
        }));
      } else {
        setEstado({
          tipo: "error",
          texto: data.mensaje || "Error al enviar el reporte",
        });
      }
    } catch (error) {
      console.error("Error al enviar reporte:", error);
      setEstado({
        tipo: "error",
        texto: "Error de conexión al enviar el reporte",
      });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="notificacion-page">
      <div className="notificacion-card">
        <div className="notificacion-card-header">
          <div>
            <h2 className="notificacion-title">
              <i className="bi bi-cloud-arrow-up-fill emoji-bounce" aria-hidden="true"></i>{" "}
              Reporte de Información y Evidencias
            </h2>
            <p className="notificacion-subtitle">
              Información institucional del instructor cargada automáticamente.
            </p>
          </div>
          <button
            type="button"
            className="btn-panel"
            onClick={() => navigate("/usuario")}
          >
            <i className="bi bi-house-door-fill" aria-hidden="true"></i> Panel de Usuario
          </button>
        </div>

        <div className="form-group evidencias-drive-box">
          <label>
            <i className="bi bi-folder2-open" aria-hidden="true"></i> Para cargar tu evidencia entra a este enlace y busca tu nombre:
          </label>

          <div className="evidencias-drive-row">
            <input
              className="input-control"
              value={DRIVE_EVIDENCIAS_URL}
              readOnly
            />

            <button
              type="button"
              className="btn-abrir-drive"
              onClick={() => window.open(DRIVE_EVIDENCIAS_URL, "_blank", "noopener,noreferrer")}
            >
              <i className="bi bi-box-arrow-up-right" aria-hidden="true"></i> Abrir enlace
            </button>
          </div>
        </div>

        {/* CAMPOS AUTOMÁTICOS */}
        <div className="evidencias-datos-grid">
          <div className="form-group">
            <label>Documento</label>
            <input
              className="input-control input-control--readonly"
              value={formulario.documento}
              readOnly
            />
          </div>

          <div className="form-group">
            <label>Nombre</label>
            <input
              className="input-control input-control--readonly"
              value={formulario.nombre}
              readOnly
            />
          </div>

          <div className="form-group">
            <label>Código Regional</label>
            <input
              className="input-control input-control--readonly"
              value={formulario.codRegional}
              readOnly
            />
          </div>

          <div className="form-group">
            <label>Regional</label>
            <input
              className="input-control input-control--readonly"
              value={formulario.regional}
              readOnly
            />
          </div>

          <div className="form-group">
            <label>Código Centro</label>
            <input
              className="input-control input-control--readonly"
              value={formulario.codCentro}
              readOnly
            />
          </div>

          <div className="form-group">
            <label>Centro de Formación</label>
            <input
              className="input-control input-control--readonly"
              value={formulario.centroFormacion}
              readOnly
            />
          </div>
        </div>

        {/* CAMPO EDITABLE */}
        <div className="form-group">
          <label>Descripción</label>
          <textarea
            className="input-control textarea-control"
            rows={3}
            placeholder="Describe brevemente las evidencias cargadas o novedades del reporte..."
            value={formulario.descripcion}
            onChange={(e) =>
              setFormulario({ ...formulario, descripcion: e.target.value })
            }
          />
        </div>

        {estado && (
          <p className={`notificacion-estado notificacion-estado--${estado.tipo}`}>
            <i
              className={`bi ${
                estado.tipo === "ok" ? "bi-check-circle-fill" : "bi-x-circle-fill"
              }`}
              aria-hidden="true"
            ></i>
            <span>{estado.texto}</span>
          </p>
        )}

        <div className="notificacion-actions">
          <button
            type="button"
            className="btn-panel"
            onClick={() => navigate("/usuario")}
          >
            <i className="bi bi-house-door-fill" aria-hidden="true"></i> Panel de Usuario
          </button>

          <button
            type="button"
            className="btn-anim btn-notificacion"
            onClick={enviarReporte}
            disabled={enviando}
          >
            <i className="bi bi-send-fill" aria-hidden="true"></i>{" "}
            {enviando ? "Enviando…" : "Enviar reporte"}
          </button>
        </div>
      </div>
    </div>
  );
}