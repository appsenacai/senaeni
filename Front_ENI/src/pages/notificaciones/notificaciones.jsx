import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "../../config/api";
import { abbreviateAreaName } from "../../utils/areaLabel";
import "../../styles/pages/notificaciones/Notificaciones.css";

export default function EnviarNotificacionPorArea() {
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const esAdmin = usuario.rol === "Administrador";
  const [mensaje, setMensaje] = useState("");
  const [asunto, setAsunto] = useState("");
  const [areas, setAreas] = useState([]);
  const [estado, setEstado] = useState(null); // { tipo: 'ok' | 'warn' | 'error', texto: string }
  const [archivos, setArchivos] = useState([]);
  const [areasSeleccionadas, setAreasSeleccionadas] = useState([]);
  const [areaSeleccionTemporal, setAreaSeleccionTemporal] = useState("");

  useEffect(() => {
    fetch(apiUrl("/api/areas"))
      .then((res) => res.json())
      .then((data) => setAreas(data.areas || data))
      .catch(() =>
        setEstado({ tipo: "warn", texto: "No se pudieron cargar las áreas" })
      );
  }, []);

  const enviarNotificacion = async () => {
    const token = localStorage.getItem("token");
    const areaIds = areasSeleccionadas.map((a) => a.id);

    if (!areaIds.length || !asunto || !mensaje) {
      setEstado({
        tipo: "warn",
        texto: "Selecciona al menos un área y escribe asunto y mensaje",
      });
      return;
    }

    try {
      const formData = new FormData();
      formData.append("areaIds", JSON.stringify(areaIds));
      formData.append("asunto", asunto);
      formData.append("mensaje", mensaje);

      archivos
        .filter((a) => a.file)
        .forEach((a) => {
          formData.append("archivos", a.file);
        });

      const res = await fetch(apiUrl("/api/usuarios/notificar-por-area"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setEstado({ tipo: "ok", texto: data.mensaje });
        setMensaje("");
        setAsunto("");
        setAreasSeleccionadas([]);
        setArchivos([]);
      } else {
        setEstado({
          tipo: "error",
          texto: data.mensaje || "Error al enviar notificación",
        });
      }
    } catch (err) {
      console.error(err);
      setEstado({
        tipo: "warn",
        texto: "Error de conexión con el servidor",
      });
    }
  };

  return (
    <div className="notificacion-page">
      <div className="notificacion-card">
        <div className="notificacion-card-header">
          <div>
            <h2 className="notificacion-title">
              <i className="bi bi-bell-fill emoji-bounce" aria-hidden="true"></i> Enviar notificación por Red
            </h2>
            <p className="notificacion-subtitle">
              Selecciona una red de conocimiento y escribe el mensaje que recibirán
              sus usuarios.
            </p>
          </div>
          <button
            type="button"
            className="btn-panel"
            onClick={() => navigate(esAdmin ? "/administrador" : "/usuario")}
          >
            <i className="bi bi-house-door-fill" aria-hidden="true"></i> Panel de Usuario
          </button>
        </div>

        {/* Selector de áreas + botones */}
        <div className="form-group">
          <label>Red / Área</label>
          <div className="area-selector-row">
            <select
              className="input-control"
              value={areaSeleccionTemporal}
              onChange={(e) => setAreaSeleccionTemporal(e.target.value)}
            >
              <option value="">Selecciona un área</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.codigo} - {abbreviateAreaName(a.nombre || a.name || a.descripcion || a.codigo)}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn-anim"
              onClick={() => {
                if (!areaSeleccionTemporal) return;

                const yaExiste = areasSeleccionadas.some(
                  (a) => a.id === Number(areaSeleccionTemporal)
                );
                if (yaExiste) return;

                const areaObj = areas.find(
                  (a) => a.id === Number(areaSeleccionTemporal)
                );
                if (!areaObj) return;

                setAreasSeleccionadas((prev) => [...prev, areaObj]);
                setAreaSeleccionTemporal("");
              }}
            >
              <i className="bi bi-plus-lg" aria-hidden="true"></i> Agregar
            </button>

            <button
              type="button"
              className="btn-anim btn-notificar-todos"
              onClick={() => {
                const areasFaltantes = areas.filter(
                  (a) => !areasSeleccionadas.some((sel) => sel.id === a.id)
                );
                if (areasFaltantes.length > 0) {
                  setAreasSeleccionadas((prev) => [...prev, ...areasFaltantes]);
                  setEstado({
                    tipo: "ok",
                    texto: "Se seleccionaron todas las áreas",
                  });
                } else {
                  setEstado({
                    tipo: "warn",
                    texto: "Ya están todas las áreas seleccionadas",
                  });
                }
              }}
            >
              <i className="bi bi-broadcast" aria-hidden="true"></i> Notificar a todos
            </button>
          </div>
        </div>

        {/* Cuadro con áreas seleccionadas (reutiliza clases de global.css) */}
        {areasSeleccionadas.length > 0 && (
          <div className="areas-seleccionadas-box">
            <p className="areas-seleccionadas-title">Áreas seleccionadas:</p>

            <div className="areas-chips-list">
              {areasSeleccionadas.map((a) => (
                <div key={a.id} className="area-chip">
                  <span>
                    {a.codigo} - {abbreviateAreaName(a.nombre || a.name || a.descripcion || a.codigo)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAreasSeleccionadas((prev) =>
                        prev.filter((x) => x.id !== a.id)
                      )
                    }
                    className="area-chip-remove"
                    title="Quitar área"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Asunto */}
        <div className="form-group">
          <label>Asunto</label>
          <input
            className="input-control"
            type="text"
            placeholder="Asunto de la notificación"
            value={asunto}
            onChange={(e) => setAsunto(e.target.value)}
          />
        </div>

        {/* Mensaje */}
        <div className="form-group">
          <label>Mensaje</label>
          <textarea
            className="input-control textarea-control"
            placeholder="Escribe el mensaje que se enviará a los usuarios de la red seleccionada..."
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            rows={5}
          />
        </div>

        {/* PDFs */}
        <div className="form-group">
          <label>
            <i className="bi bi-paperclip" aria-hidden="true"></i> Adjuntar PDFs (máx. 5)
          </label>

          {archivos.map((item) => (
            <div key={item.id} className="pdf-upload-row">
              <input
                className="input-control"
                type="file"
                accept="application/pdf"
                onChange={(e) => {
                  const file = e.target.files[0] || null;
                  setArchivos((prev) =>
                    prev.map((a) => (a.id === item.id ? { ...a, file } : a))
                  );
                }}
              />
              {item.file && (
                <span className="pdf-file-badge">
                  <i className="bi bi-file-earmark-pdf-fill" aria-hidden="true"></i> {item.file.name}
                </span>
              )}
              <button
                type="button"
                className="btn-anim btn-cerrar"
                onClick={() =>
                  setArchivos((prev) => prev.filter((a) => a.id !== item.id))
                }
              >
                <i className="bi bi-trash3-fill" aria-hidden="true"></i> Quitar
              </button>
            </div>
          ))}

          {archivos.length < 5 && (
            <button
              type="button"
              className="btn-anim"
              onClick={() => {
                setArchivos((prev) => [
                  ...prev,
                  { id: Date.now() + Math.random(), file: null },
                ]);
              }}
            >
              <i className="bi bi-file-earmark-plus-fill" aria-hidden="true"></i> Agregar PDF
            </button>
          )}

          {archivos.length > 0 && (
            <p className="pdf-counter-text">
              Archivos: {archivos.filter((a) => a.file).length} / 5 seleccionados
            </p>
          )}
        </div>

        {/* Botones */}
        <div className="notificacion-actions">
          <button
            type="button"
            className="btn-panel"
            onClick={() => navigate(esAdmin ? "/administrador" : "/usuario")}
          >
            <i className="bi bi-house-door-fill" aria-hidden="true"></i> Panel de Usuario
          </button>

          <button
            className="btn-anim btn-notificacion"
            type="button"
            onClick={enviarNotificacion}
          >
            <i className="bi bi-send-fill" aria-hidden="true"></i> Enviar Notificación
          </button>
        </div>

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
    </div>
  );
}