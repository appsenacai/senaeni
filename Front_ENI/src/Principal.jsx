import React from "react";
import { Container, Row, Col, Navbar } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import logoEni from "./assets/logo-eni.png";
import heroAutomatizacion from "./assets/hero-automatizacion.svg";

const Principal = () => {
  const navigate = useNavigate();

  return (
    <div className="principal-page">
      {/* Navbar centrado */}
      <Navbar className="principal-navbar sticky-top py-3">
        <Container fluid className="justify-content-center px-3 px-md-4">
          <div className="principal-navbar-inner">
            <div className="logo-badge-wrap">
              <img src={logoEni} alt="ENI Logo" className="logo-eni" />
            </div>
            <div className="navbar-divider d-none d-sm-block"></div>
            <span className="titulo-principal-navbar d-none d-sm-block">
              Escuela Nacional de Instructores
            </span>
          </div>
        </Container>
      </Navbar>

      {/* Hero Section */}
      <main className="hero-section">
        <div
          className="hero-svg-bg"
          style={{ backgroundImage: `url(${heroAutomatizacion})` }}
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
            <div className="logo-badge-wrap logo-badge-wrap--footer">
              <img src={logoEni} alt="ENI Logo" className="logo-eni--footer" />
            </div>
            <h5 className="principal-footer-title">ENI 360°</h5>
            <p className="principal-footer-subtitle">
              SENA - Colombia {new Date().getFullYear()}
            </p>
          </div>

          <div className="principal-social-links">
            <a href="#" className="social-link" aria-label="Facebook">
              <i className="bi bi-facebook" aria-hidden="true"></i>
            </a>
            <a href="#" className="social-link" aria-label="Twitter / X">
              <i className="bi bi-twitter-x" aria-hidden="true"></i>
            </a>
            <a href="#" className="social-link" aria-label="Instagram">
              <i className="bi bi-instagram" aria-hidden="true"></i>
            </a>
            <a href="#" className="social-link" aria-label="LinkedIn">
              <i className="bi bi-linkedin" aria-hidden="true"></i>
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