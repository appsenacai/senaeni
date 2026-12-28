import React from "react";
import { Container, Row, Col, Navbar } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { getBrandLogo, getHeroBackground } from "../../utils/theme";
import "../../styles/pages/public/Principal.css";

const Principal = () => {
  const navigate = useNavigate();
  const heroBg = getHeroBackground();
  const logoEni = getBrandLogo();

  return (
    <div className="principal-page">
      {/* Navbar centrado */}
      <Navbar className="principal-navbar sticky-top">
        <Container fluid className="principal-navbar-container">
          <div className="principal-navbar-inner">
            <img
              src={logoEni}
              alt="ENI 360° Logo"
              className="logo-eni"
            />
            <div className="navbar-divider" aria-hidden="true"></div>
            <span className="titulo-principal-navbar">
              ESCUELA NACIONAL DE INSTRUCTORES
            </span>
          </div>
        </Container>
      </Navbar>

      {/* Hero Section */}
      <main className="hero-section">
        <div
          className="hero-svg-bg"
          style={{ backgroundImage: `url(${heroBg})` }}
          aria-hidden="true"
        ></div>
        <div className="hero-overlay" aria-hidden="true"></div>

        <Container className="hero-content fade-in-up">
          <Row className="justify-content-center text-center">
            <Col lg={10}>
              <div className="mb-3">
                <span className="badge-plataforma">
                  <i className="bi bi-cpu-fill" aria-hidden="true"></i> Plataforma de Gestión Académica
                </span>
              </div>

              <h1 className="display-2 main-title">
                Bienvenido a <br />
                <span className="text-gradient">ENI 360°</span>
              </h1>

              <p className="description-text">
                Herramienta integral para la excelencia del instructor SENA — Centro de Automatización Industrial.
              </p>

              <div className="hero-cta-group">
                <button
                  type="button"
                  className="btn-ingresar"
                  onClick={() => navigate("/login")}
                >
                  <i className="bi bi-box-arrow-in-right" aria-hidden="true"></i>
                  <span>Entrar al sistema</span>
                </button>
              </div>
            </Col>
          </Row>
        </Container>
      </main>

      {/* Footer centrado */}
      <footer className="principal-footer">
        <Container>
          <div className="principal-footer-brand">
            <img
              src={logoEni}
              alt="ENI 360° Logo"
              className="logo-eni--footer"
            />
            <p className="principal-footer-subtitle">
              SENA · Colombia 2026
            </p>
          </div>

          <div className="principal-social-links">
            <a
              href="https://www.facebook.com/SENA/"
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
              aria-label="Facebook oficial del SENA"
            >
              <i className="bi bi-facebook" aria-hidden="true"></i>
            </a>
            <a
              href="https://x.com/SENAComunica"
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
              aria-label="X (Twitter) oficial del SENA"
            >
              <i className="bi bi-twitter-x" aria-hidden="true"></i>
            </a>
            <a
              href="https://www.instagram.com/senacomunica/"
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
              aria-label="Instagram oficial del SENA"
            >
              <i className="bi bi-instagram" aria-hidden="true"></i>
            </a>
            <a
              href="https://www.linkedin.com/school/servicio-nacional-de-aprendizaje-sena/"
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
              aria-label="LinkedIn oficial del SENA"
            >
              <i className="bi bi-linkedin" aria-hidden="true"></i>
            </a>
            <a
              href="https://www.youtube.com/@SENAComunica"
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
              aria-label="YouTube oficial del SENA"
            >
              <i className="bi bi-youtube" aria-hidden="true"></i>
            </a>
            <a
              href="https://www.tiktok.com/@senacomunica_"
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
              aria-label="TikTok oficial del SENA"
            >
              <i className="bi bi-tiktok" aria-hidden="true"></i>
            </a>
          </div>

          <div className="principal-footer-contact">
            <p>Calle 57 No. 8 - 69 Bogotá D.C.</p>
            <p>Línea de atención: +57 601 736 6060</p>
          </div>
        </Container>
      </footer>
    </div>
  );
};

export default Principal;