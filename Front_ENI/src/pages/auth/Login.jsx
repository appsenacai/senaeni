import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import TurnstileWidget from "../../components/TurnstileWidget";
import { apiUrl } from "../../config/api";
import { TURNSTILE_SITE_KEY } from "../../config/turnstile";
import { getHeroBackground } from "../../utils/theme";
import "../../styles/pages/auth/Login.css";

export default function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [mensaje, setMensaje] = useState(null); // { tipo: 'ok' | 'warn' | 'error', texto: string }
  const [captchaToken, setCaptchaToken] = useState(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const turnstileRef = useRef(null);
  const redirectTimeoutRef = useRef(null);
  const navigate = useNavigate();

  const isBusy = isLoggingIn || isRedirecting;

  useEffect(() => {
    return () => {
      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // NO hacer trim() en la contraseña para permitir espacios si el usuario los necesita
    setFormData({ ...formData, [name]: name === "password" ? value : value.trim() });
  };

  const handleCaptchaChange = (token) => {
    setCaptchaToken(token);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isBusy) return;
    setMensaje(null);

    if (!captchaToken) {
      setMensaje({
        tipo: "error",
        texto: "Por favor completa la verificación de seguridad",
      });
      return;
    }

    try {
      setIsLoggingIn(true);
      const res = await fetch(apiUrl("/api/usuarios/login"), {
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
        localStorage.setItem("token", data.token);
        localStorage.setItem("usuario", JSON.stringify(data.usuario));
        localStorage.setItem(
          "requiereCambioPassword",
          data.requiereCambioPassword ? "true" : "false"
        );

        setIsRedirecting(true);
        setMensaje({
          tipo: "ok",
          texto: "Inicio de sesión exitoso",
        });

        if (turnstileRef.current) {
          turnstileRef.current.reset();
        }
        setCaptchaToken(null);

        redirectTimeoutRef.current = setTimeout(() => {
          if (data.requiereCambioPassword) {
            navigate("/configuracion");
          } else if (data.usuario.rol === "Administrador") {
            navigate("/administrador");
          } else {
            navigate("/usuario");
          }
        }, 500);
      } else {
        setMensaje({
          tipo: "error",
          texto: data.mensaje || "Credenciales incorrectas",
        });

        if (turnstileRef.current) {
          turnstileRef.current.reset();
        }
        setCaptchaToken(null);
      }
    } catch (error) {
      console.error("Error al conectar:", error);
      setMensaje({
        tipo: "warn",
        texto: "No se pudo conectar al servidor",
      });

      if (turnstileRef.current) {
        turnstileRef.current.reset();
      }
      setCaptchaToken(null);
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="login-page">
      <div
        className="login-svg-bg"
        style={{ backgroundImage: `url(${getHeroBackground()})` }}
        aria-hidden="true"
      ></div>
      <div className="login-overlay" aria-hidden="true"></div>

      <div className="login-container fade-in-up">
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-header">
            <h2>
              <i className="bi bi-person-circle" aria-hidden="true"></i> Iniciar Sesión
            </h2>
            <p className="login-subtitle">
              Escuela Nacional de Instructores — ENI 360°
            </p>
          </div>

          <div className="login-field-group">
            <label htmlFor="email">
              <i className="bi bi-envelope-fill" aria-hidden="true"></i> Correo electrónico SENA
            </label>
            <input
              id="email"
              type="text"
              name="email"
              placeholder="Correo electrónico SENA"
              value={formData.email}
              onChange={handleChange}
              disabled={isBusy}
              required
            />
          </div>

          <div className="login-field-group">
            <label htmlFor="password">
              <i className="bi bi-shield-lock-fill" aria-hidden="true"></i> Contraseña
            </label>
            <div className="password-input-wrapper">
              <input
                id="password"
                type={mostrarPassword ? "text" : "password"}
                name="password"
                placeholder="Número de documento (Cédula)"
                value={formData.password}
                onChange={handleChange}
                disabled={isBusy}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setMostrarPassword(!mostrarPassword)}
                disabled={isBusy}
                aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                title={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                <i
                  className={`bi ${mostrarPassword ? "bi-eye-slash-fill" : "bi-eye-fill"}`}
                  aria-hidden="true"
                ></i>
              </button>
            </div>
          </div>

          <div className="recaptcha-container">
            <TurnstileWidget
              ref={turnstileRef}
              siteKey={TURNSTILE_SITE_KEY}
              onVerify={handleCaptchaChange}
            />
          </div>

          <div className="login-actions">
            <button
              type="submit"
              className="btn-guardar"
              disabled={isBusy || !captchaToken}
            >
              <i className="bi bi-box-arrow-in-right" aria-hidden="true"></i>
              <span>
                {isRedirecting
                  ? "Redirigiendo..."
                  : isLoggingIn
                    ? "Iniciando sesión..."
                    : "Entrar"}
              </span>
            </button>

            <button
              type="button"
              className="btn-volver"
              onClick={() => navigate("/")}
              disabled={isBusy}
            >
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Volver al inicio
            </button>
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
        </form>
      </div>
    </div>
  );
}