import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ReCAPTCHA from "react-google-recaptcha";
import { abbreviateAreaName } from "./utils/areaLabel";
import { apiUrl } from "./config/api";
import { RECAPTCHA_SITE_KEY } from "./config/recaptcha";
import heroAutomatizacion from "./assets/hero-automatizacion.svg";

export default function Registro() {
  const navigate = useNavigate();

  const usuarioActual = JSON.parse(localStorage.getItem("usuario"));

  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    email: "",
    password: "",
    codigoArea: "",
    rol: usuarioActual?.rol === "Administrador" ? "" : "Formador",
  });

  const [mensaje, setMensaje] = useState(null); // { tipo: 'ok' | 'warn' | 'error', texto: string }
  const [areas, setAreas] = useState([]);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [captchaToken, setCaptchaToken] = useState(null);
  const recaptchaRef = useRef(null);

  useEffect(() => {
    fetch(apiUrl("/api/areas"))
      .then((res) => res.json())
      .then((data) => setAreas(data.areas || data))
      .catch(() =>
        setMensaje({
          tipo: "warn",
          texto: "No se pudieron cargar las áreas, intenta más tarde",
        })
      );
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value.trim(),
    });
  };

  const handleCaptchaChange = (token) => {
    setCaptchaToken(token);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje(null);

    if (!captchaToken) {
      setMensaje({
        tipo: "error",
        texto: "Por favor completa la verificación reCAPTCHA",
      });
      return;
    }

    try {
      const res = await fetch(apiUrl("/api/usuarios/register"), {
        method: "POST",
        mode: "cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          captchaToken: captchaToken,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        if (recaptchaRef.current) {
          recaptchaRef.current.reset();
        }
        setCaptchaToken(null);

        if (usuarioActual?.rol === "Administrador") {
          setMensaje({
            tipo: "ok",
            texto: "Registro exitoso.",
          });
          setTimeout(() => {
            window.location.href = "/administrador";
          }, 1500);
        } else {
          setMensaje({
            tipo: "ok",
            texto: "Registro exitoso. Redirigiendo al inicio de sesión...",
          });
          setTimeout(() => navigate("/login"), 1000);
        }
      } else {
        setMensaje({
          tipo: "error",
          texto: `${data.mensaje}${data.error ? ` - ${data.error}` : ""}`,
        });
        if (recaptchaRef.current) {
          recaptchaRef.current.reset();
        }
        setCaptchaToken(null);
      }
    } catch (error) {
      console.error("Error de conexión:", error);
      setMensaje({
        tipo: "warn",
        texto: "No se pudo conectar al servidor",
      });
      if (recaptchaRef.current) {
        recaptchaRef.current.reset();
      }
      setCaptchaToken(null);
    }
  };

  return (
    <div className="login-page">
      <div
        className="login-svg-bg"
        style={{ backgroundImage: `url(${heroAutomatizacion})` }}
        aria-hidden="true"
      />
      <div className="login-overlay" aria-hidden="true" />

      <div className="registro-container">
        <form className="registro-form" onSubmit={handleSubmit}>
          <div className="login-header">
            <h2>
              <i className="bi bi-person-plus-fill" aria-hidden="true"></i> Registro de Usuario
            </h2>
            <p className="login-subtitle">
              Plataforma ENI 360° • Centro de Automatización Industrial
            </p>
          </div>

          <div className="registro-grid-2">
            <div className="login-field-group">
              <label htmlFor="reg-nombre">
                <i className="bi bi-person-fill" aria-hidden="true"></i> Nombre
              </label>
              <input
                id="reg-nombre"
                type="text"
                name="nombre"
                placeholder="Nombre completo"
                value={formData.nombre}
                onChange={handleChange}
                required
              />
            </div>

            <div className="login-field-group">
              <label htmlFor="reg-apellido">
                <i className="bi bi-person-vcard-fill" aria-hidden="true"></i> Apellido
              </label>
              <input
                id="reg-apellido"
                type="text"
                name="apellido"
                placeholder="Apellido completo"
                value={formData.apellido}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="login-field-group">
            <label htmlFor="reg-email">
              <i className="bi bi-envelope-fill" aria-hidden="true"></i> Correo electrónico
            </label>
            <input
              id="reg-email"
              type="email"
              name="email"
              placeholder="Correo electrónico actual"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="login-field-group">
            <label htmlFor="reg-password">
              <i className="bi bi-lock-fill" aria-hidden="true"></i> Contraseña
            </label>
            <div className="password-input-wrapper">
              <input
                id="reg-password"
                type={mostrarPassword ? "text" : "password"}
                name="password"
                placeholder="Contraseña"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                aria-label={mostrarPassword ? "Ocultar contraseña" : "Ver contraseña"}
                onClick={() => setMostrarPassword((prev) => !prev)}
              >
                <i
                  className={`bi ${mostrarPassword ? "bi-eye-slash-fill" : "bi-eye-fill"}`}
                  aria-hidden="true"
                ></i>
              </button>
            </div>
          </div>

          <div className="login-field-group">
            <label htmlFor="reg-area">
              <i className="bi bi-diagram-3-fill" aria-hidden="true"></i> Área / Red de conocimiento
            </label>
            <select
              id="reg-area"
              name="codigoArea"
              value={formData.codigoArea}
              onChange={handleChange}
              required
            >
              <option value="">Selecciona un área</option>
              {areas.map((a) => (
                <option key={a.id} value={a.codigo}>
                  {a.codigo} - {abbreviateAreaName(a.nombre || a.name || a.descripcion || a.codigo)}
                </option>
              ))}
            </select>
          </div>

          {usuarioActual?.rol === "Administrador" && (
            <div className="login-field-group">
              <label htmlFor="reg-rol">
                <i className="bi bi-shield-check" aria-hidden="true"></i> Rol asignado
              </label>
              <select
                id="reg-rol"
                name="rol"
                value={formData.rol}
                onChange={handleChange}
                required
              >
                <option value="">Seleccionar rol</option>
                <option value="Formador">Formador</option>
                <option value="Administrador">Administrador</option>
              </select>
            </div>
          )}

          <div className="recaptcha-container">
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={RECAPTCHA_SITE_KEY}
              onChange={handleCaptchaChange}
            />
          </div>

          {mensaje && (
            <p className={`notificacion-estado notificacion-estado--${mensaje.tipo}`}>
              <i
                className={`bi ${
                  mensaje.tipo === "ok"
                    ? "bi-check-circle-fill"
                    : mensaje.tipo === "error"
                      ? "bi-x-circle-fill"
                      : "bi-exclamation-triangle-fill"
                }`}
                aria-hidden="true"
              ></i>
              <span>{mensaje.texto}</span>
            </p>
          )}

          <div className="registro-actions">
            <button
              type="button"
              className="btn-volver"
              onClick={() => navigate(-1)}
            >
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Regresar
            </button>

            <button
              type="submit"
              className="btn-guardar"
              disabled={!captchaToken}
            >
              <i className="bi bi-person-check-fill" aria-hidden="true"></i> Registrarse
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}