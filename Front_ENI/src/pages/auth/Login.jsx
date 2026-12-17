import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ReCAPTCHA from "react-google-recaptcha";
import { apiUrl } from "../../config/api";
import { RECAPTCHA_SITE_KEY } from "../../config/recaptcha";
import { getHeroBackground } from "../../utils/theme";
import "../../styles/pages/auth/Login.css";

export default function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [mensaje, setMensaje] = useState(null); // { tipo: 'ok' | 'warn' | 'error', texto: string }
  const [captchaToken, setCaptchaToken] = useState(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  // TEMPORAL: rol para acceso sin backend en pruebas de frontend
  const [devRol, setDevRol] = useState("Administrador");
  const recaptchaRef = useRef(null);
  const navigate = useNavigate();

  // TEMPORAL: Inicio de sesión simulado para probar vistas y roles sin backend
  const handleDevLogin = () => {
    const mockUsuario = {
      id: 1,
      nombre: `Prueba (${devRol})`,
      email: "prueba@sena.edu.co",
      rol: devRol,
      areaId: 1,
      estado: "Activo",
    };

    localStorage.setItem("token", "dev-mock-token");
    localStorage.setItem("usuario", JSON.stringify(mockUsuario));
    localStorage.setItem("requiereCambioPassword", "false");

    if (devRol === "Administrador") {
      navigate("/administrador");
    } else {
      navigate("/usuario");
    }
  };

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
    setMensaje(null);

    if (!captchaToken) {
      setMensaje({
        tipo: "error",
        texto: "Por favor completa la verificación reCAPTCHA",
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

        setMensaje({
          tipo: "ok",
          texto: "Inicio de sesión exitoso",
        });

        if (recaptchaRef.current) {
          recaptchaRef.current.reset();
        }
        setCaptchaToken(null);

        setTimeout(() => {
          if (data.requiereCambioPassword) {
            navigate("/configuracion");
          } else if (data.usuario.rol === "Administrador") {
            navigate("/administrador");
          } else {
            navigate("/usuario");
          }
        }, 1500);
      } else {
        setMensaje({
          tipo: "error",
          texto: data.mensaje || "Credenciales incorrectas",
        });

        if (recaptchaRef.current) {
          recaptchaRef.current.reset();
        }
        setCaptchaToken(null);
      }
    } catch (error) {
      console.error("Error al conectar:", error);
      setMensaje({
        tipo: "warn",
        texto: "No se pudo conectar al servidor",
      });

      if (recaptchaRef.current) {
        recaptchaRef.current.reset();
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
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setMostrarPassword(!mostrarPassword)}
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
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={RECAPTCHA_SITE_KEY}
              onChange={handleCaptchaChange}
            />
          </div>

          <div className="login-actions">
            <button
              type="submit"
              className="btn-guardar"
              disabled={isLoggingIn || !captchaToken}
            >
              <i className="bi bi-box-arrow-in-right" aria-hidden="true"></i>
              <span>{isLoggingIn ? "Iniciando sesión..." : "Entrar"}</span>
            </button>

            <button
              type="button"
              className="btn-volver"
              onClick={() => navigate("/")}
            >
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Volver al inicio
            </button>
          </div>

          {/* TEMPORAL: Acceso sin backend para pruebas de interfaz y roles */}
          <div
            style={{
              marginTop: "1rem",
              paddingTop: "1rem",
              borderTop: "1px dashed rgba(0, 0, 0, 0.15)",
            }}
          >
            <div className="login-field-group" style={{ marginBottom: "0.75rem" }}>
              <label htmlFor="dev-rol">
                <i className="bi bi-tools" aria-hidden="true"></i> Modo prueba sin backend (Rol)
              </label>
              <select
                id="dev-rol"
                value={devRol}
                onChange={(e) => setDevRol(e.target.value)}
              >
                <option value="Administrador">Administrador</option>
                <option value="Formador">Formador</option>
                <option value="Usuario">Usuario</option>
                <option value="Editor">Editor</option>
              </select>
            </div>
            <button
              type="button"
              className="btn-volver"
              style={{ width: "100%" }}
              onClick={handleDevLogin}
            >
              <i className="bi bi-unlock-fill" aria-hidden="true"></i> Entrar sin iniciar sesión ({devRol})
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