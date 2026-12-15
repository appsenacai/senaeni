import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import authFetch from "./utils/authFetch";
import { apiUrl } from "./config/api";

export default function Configuracion() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [requiereCambioPassword, setRequiereCambioPassword] = useState(false);
  const [config, setConfig] = useState({
    tamanoLetra: "mediano",
    tema: "claro",
    notificaciones: true,
    idioma: "español"
  });
  const [passwordForm, setPasswordForm] = useState({
    passwordActual: "",
    nuevaPassword: "",
    confirmarPassword: "",
  });
  const [guardado, setGuardado] = useState(false);
  const [mensajePassword, setMensajePassword] = useState("");
  const [guardandoPassword, setGuardandoPassword] = useState(false);
  const [mostrarFormularioPassword, setMostrarFormularioPassword] = useState(false);
  const [mostrarPasswords, setMostrarPasswords] = useState({
    passwordActual: false,
    nuevaPassword: false,
    confirmarPassword: false,
  });

  useEffect(() => {
    const datosUsuario = JSON.parse(localStorage.getItem("usuario") || "null");
    const token = localStorage.getItem("token");
    const cambioObligatorio = localStorage.getItem("requiereCambioPassword") === "true";

    if (!token || !datosUsuario) {
      navigate("/login");
    } else {
      setUsuario(datosUsuario);
      setRequiereCambioPassword(cambioObligatorio);
      setMostrarFormularioPassword(cambioObligatorio);

      const configGuardada = localStorage.getItem("configuracion");
      if (configGuardada) {
        const parsed = JSON.parse(configGuardada);
        setConfig(parsed);
        aplicarConfiguracion(parsed);
      }
    }
  }, [navigate]);

  const aplicarConfiguracion = (configuracion) => {
    const root = document.documentElement;

    switch (configuracion.tamanoLetra) {
      case "pequeno":
        root.style.fontSize = "14px";
        break;
      case "mediano":
        root.style.fontSize = "16px";
        break;
      case "grande":
        root.style.fontSize = "18px";
        break;
      case "muy-grande":
        root.style.fontSize = "20px";
        break;
      default:
        root.style.fontSize = "16px";
    }

    if (configuracion.tema === "oscuro") {
      root.style.setProperty("--bg-app", "#0f172a");
      root.style.setProperty("--bg-surface", "#1e293b");
      root.style.setProperty("--bg-header", "rgba(30, 41, 59, 0.96)");
      root.style.setProperty("--bg-subtle", "#263348");
      root.style.setProperty("--border-color", "#334155");
      root.style.setProperty("--border-strong", "#475569");
      root.style.setProperty("--sena-texto-oscuro", "#f8fafc");
      root.style.setProperty("--sena-texto-secundario", "#cbd5e1");
      root.style.setProperty("--sena-texto-suave", "#94a3b8");
      root.style.setProperty("--sena-verde-suave", "rgba(57, 169, 0, 0.16)");
      root.style.setProperty("--sena-verde-borde", "rgba(57, 169, 0, 0.45)");
      root.style.setProperty("--sena-naranja-suave", "rgba(252, 115, 35, 0.16)");
    } else {
      root.style.setProperty("--bg-app", "#eef2f6");
      root.style.setProperty("--bg-surface", "#ffffff");
      root.style.setProperty("--bg-header", "rgba(255, 255, 255, 0.96)");
      root.style.setProperty("--bg-subtle", "#e2e8f0");
      root.style.setProperty("--border-color", "#cbd5e1");
      root.style.setProperty("--border-strong", "#94a3b8");
      root.style.setProperty("--sena-texto-oscuro", "#0f172a");
      root.style.setProperty("--sena-texto-secundario", "#334155");
      root.style.setProperty("--sena-texto-suave", "#64748b");
      root.style.setProperty("--sena-verde-suave", "#ecfdf5");
      root.style.setProperty("--sena-verde-borde", "#86efac");
      root.style.setProperty("--sena-naranja-suave", "#fff7ed");
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newConfig = {
      ...config,
      [name]: type === "checkbox" ? checked : value
    };
    setConfig(newConfig);
    aplicarConfiguracion(newConfig);
  };

  const guardarConfiguracion = () => {
    localStorage.setItem("configuracion", JSON.stringify(config));
    setGuardado(true);
    setTimeout(() => setGuardado(false), 3000);
  };

  const handlePasswordInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleMostrarPassword = (campo) => {
    setMostrarPasswords((prev) => ({
      ...prev,
      [campo]: !prev[campo],
    }));
  };

  const renderPasswordField = (name, placeholder) => (
    <div className="password-input-wrapper">
      <input
        type={mostrarPasswords[name] ? "text" : "password"}
        name={name}
        placeholder={placeholder}
        value={passwordForm[name]}
        onChange={handlePasswordInputChange}
        required
      />
      <button
        type="button"
        className="password-toggle-btn"
        onClick={() => toggleMostrarPassword(name)}
        aria-label={mostrarPasswords[name] ? `Ocultar ${placeholder}` : `Mostrar ${placeholder}`}
        title={mostrarPasswords[name] ? "Ocultar contraseña" : "Mostrar contraseña"}
      >
        <i
          className={`bi ${mostrarPasswords[name] ? "bi-eye-slash-fill" : "bi-eye-fill"}`}
          aria-hidden="true"
        ></i>
      </button>
    </div>
  );

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setMensajePassword("");

    if (!passwordForm.passwordActual || !passwordForm.nuevaPassword || !passwordForm.confirmarPassword) {
      setMensajePassword("Completa todos los campos para cambiar la contraseña.");
      return;
    }

    if (passwordForm.nuevaPassword !== passwordForm.confirmarPassword) {
      setMensajePassword("La nueva contraseña y la confirmación no coinciden.");
      return;
    }

    if (passwordForm.nuevaPassword === passwordForm.passwordActual) {
      setMensajePassword("Debes elegir una contraseña diferente a la actual.");
      return;
    }

    try {
      setGuardandoPassword(true);
      const response = await authFetch(apiUrl("/api/usuarios/cambiar-password"), {
        method: "POST",
        body: JSON.stringify({
          userId: usuario.id,
          passwordActual: passwordForm.passwordActual,
          nuevaPassword: passwordForm.nuevaPassword,
        }),
      });

      if (!response) return;

      const data = await response.json();

      if (!response.ok) {
        setMensajePassword(data.mensaje || "No fue posible cambiar la contraseña.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("usuario", JSON.stringify(data.usuario));
      localStorage.setItem(
        "requiereCambioPassword",
        data.requiereCambioPassword ? "true" : "false"
      );

      setUsuario(data.usuario);
      setRequiereCambioPassword(Boolean(data.requiereCambioPassword));
      setPasswordForm({ passwordActual: "", nuevaPassword: "", confirmarPassword: "" });
      setMensajePassword("Contraseña actualizada correctamente.");

      if (!data.requiereCambioPassword) {
        setTimeout(() => {
          if (data.usuario.rol === "Administrador") {
            navigate("/administrador");
          } else {
            navigate("/usuario");
          }
        }, 800);
      }
    } catch (error) {
      console.error("Error al cambiar la contraseña:", error);
      setMensajePassword("No se pudo conectar con el servidor.");
    } finally {
      setGuardandoPassword(false);
    }
  };

  const restaurarValores = () => {
    const configPorDefecto = {
      tamanoLetra: "mediano",
      tema: "claro",
      notificaciones: true,
      idioma: "español"
    };
    setConfig(configPorDefecto);
    aplicarConfiguracion(configPorDefecto);
    localStorage.setItem("configuracion", JSON.stringify(configPorDefecto));
  };

  if (!usuario) return <p className="loading-text">Cargando...</p>;

  return (
    <div className="config-container">
      <header className="config-header">
        {!requiereCambioPassword && (
          <button className="btn-volver" onClick={() => navigate(-1)} type="button">
            <i className="bi bi-arrow-left" aria-hidden="true"></i> Volver
          </button>
        )}
        <h2>
          <i className="bi bi-gear-fill emoji-bounce" aria-hidden="true"></i> Configuración del Sistema
        </h2>
      </header>

      <main className="config-main">
        {!requiereCambioPassword && (
          <div className="config-section">
            <h3>
              <i className="bi bi-shield-lock-fill" aria-hidden="true"></i> Seguridad de acceso
            </h3>
            <p className="config-texto-secundario">
              Puedes actualizar tu contraseña cuando lo necesites.
            </p>

            <form className="password-change-form" onSubmit={handlePasswordSubmit}>
              <div className="password-grid">
                {renderPasswordField("passwordActual", "Contraseña actual")}
                {renderPasswordField("nuevaPassword", "Nueva contraseña")}
                {renderPasswordField("confirmarPassword", "Confirmar nueva contraseña")}
              </div>

              <div className="password-actions">
                <button className="btn-guardar" type="submit" disabled={guardandoPassword}>
                  {guardandoPassword ? "Guardando..." : "Actualizar contraseña"}
                </button>
              </div>

              {mensajePassword && <div className="config-mensaje-password">{mensajePassword}</div>}
            </form>
          </div>
        )}

        <div className="config-section">
          <h3>
            <i className="bi bi-palette-fill" aria-hidden="true"></i> Apariencia
          </h3>

          <div className="config-item">
            <label htmlFor="tamanoLetra">Tamaño de letra</label>
            <select
              id="tamanoLetra"
              name="tamanoLetra"
              value={config.tamanoLetra}
              onChange={handleChange}
              className="config-select"
            >
              <option value="pequeno">Pequeño</option>
              <option value="mediano">Mediano</option>
              <option value="grande">Grande</option>
              <option value="muy-grande">Muy Grande</option>
            </select>
          </div>

          <div className="config-item">
            <label htmlFor="tema">Tema de la interfaz</label>
            <select
              id="tema"
              name="tema"
              value={config.tema}
              onChange={handleChange}
              className="config-select"
            >
              <option value="claro">Claro</option>
              <option value="oscuro">Oscuro</option>
            </select>
          </div>
        </div>

        <div className="config-section">
          <h3>
            <i className="bi bi-bell-fill" aria-hidden="true"></i> Notificaciones
          </h3>

          <div className="config-item checkbox-item">
            <label htmlFor="notificaciones">
              <input
                type="checkbox"
                id="notificaciones"
                name="notificaciones"
                checked={config.notificaciones}
                onChange={handleChange}
              />
              Recibir notificaciones del sistema
            </label>
          </div>
        </div>

        <div className="config-section">
          <h3>
            <i className="bi bi-globe2" aria-hidden="true"></i> Idioma
          </h3>

          <div className="config-item">
            <label htmlFor="idioma">Idioma de la interfaz</label>
            <select
              id="idioma"
              name="idioma"
              value={config.idioma}
              onChange={handleChange}
              className="config-select"
            >
              <option value="español">Español</option>
              <option value="ingles" disabled>Inglés (Próximamente)</option>
            </select>
          </div>
        </div>

        <div className="config-section">
          <h3>
            <i className="bi bi-info-circle-fill" aria-hidden="true"></i> Información del Sistema
          </h3>
          <div className="config-info">
            <p><strong>Versión:</strong> ENI-360 v2.0</p>
            <p><strong>Última actualización:</strong> {new Date().getFullYear()}</p>
            <p><strong>Usuario actual:</strong> {usuario.nombre} ({usuario.rol})</p>
          </div>
        </div>

        {!requiereCambioPassword && (
          <div className="config-actions">
            <button className="btn-restaurar" onClick={restaurarValores} type="button">
              <i className="bi bi-arrow-counterclockwise" aria-hidden="true"></i> Restaurar valores por defecto
            </button>
            <button className="btn-guardar" onClick={guardarConfiguracion} type="button">
              <i className="bi bi-check2-circle" aria-hidden="true"></i> Guardar configuración
            </button>
          </div>
        )}

        {guardado && (
          <div className="config-mensaje-exito">
            <i className="bi bi-check-circle-fill" aria-hidden="true"></i> Configuración guardada correctamente
          </div>
        )}
      </main>

      {requiereCambioPassword && (
        <div className="modal-overlay password-modal-overlay">
          <div className="modal-content password-modal-content">
            <div className="modal-header">
              <h3>Cambio obligatorio de contraseña</h3>
            </div>
            <p className="password-modal-text">
              Por seguridad, debes reemplazar la clave temporal "TU CEDULA" antes de acceder al sistema.
            </p>
            <p className="password-modal-text password-modal-text-muted">
              Hasta completar este paso, no podrás navegar a otros módulos.
            </p>
            {!mostrarFormularioPassword && (
              <div className="password-actions password-modal-actions">
                <button
                  type="button"
                  className="btn-guardar"
                  onClick={() => setMostrarFormularioPassword(true)}
                >
                  Cambiar contraseña
                </button>
              </div>
            )}

            {mostrarFormularioPassword && (
              <form className="password-change-form password-modal-form" onSubmit={handlePasswordSubmit}>
                <div className="password-grid password-grid-modal">
                  {renderPasswordField("passwordActual", "Contraseña actual")}
                  {renderPasswordField("nuevaPassword", "Nueva contraseña")}
                  {renderPasswordField("confirmarPassword", "Confirmar nueva contraseña")}
                </div>

                <div className="password-actions password-modal-actions">
                  <button className="btn-guardar" type="submit" disabled={guardandoPassword}>
                    {guardandoPassword ? "Guardando..." : "Actualizar contraseña"}
                  </button>
                </div>

                {mensajePassword && (
                  <div className="config-mensaje-password password-modal-message">
                    {mensajePassword}
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}