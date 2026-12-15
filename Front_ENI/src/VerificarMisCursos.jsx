import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import GetMyCourses from "./services/Cursos/GetMyCourses";
import GetAllAreas from "./services/Areas/GetAllAreas";
import { abbreviateAreaName } from "./utils/areaLabel";

/**
 * Componente para que Formadores verifiquen sus cursos asignados
 * Solo muestra cursos del área a la que pertenece el formador
 */
export default function VerificarMisCursos() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [cursos, setCursos] = useState([]);
  const [areasMap, setAreasMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const datosUsuario = JSON.parse(localStorage.getItem("usuario"));
    const token = localStorage.getItem("token");

    if (!token || !datosUsuario) {
      navigate("/login");
    } else if (datosUsuario.rol !== "Formador") {
      navigate("/usuario");
    } else {
      setUsuario(datosUsuario);
      loadAreas();
      loadCursos();
    }
  }, [navigate]);

  const loadAreas = async () => {
    try {
      const arr = await GetAllAreas();
      const map = {};
      (arr || []).forEach((a) => {
        const id = String(a.id ?? a.codigo ?? a.codigoArea ?? a.areaId ?? a.area_id ?? "");
        const nombre = a.nombre ?? a.name ?? a.descripcion ?? a.nombreArea ?? "";
        if (id) map[id] = nombre;
      });
      setAreasMap(map);
    } catch (err) {
      console.warn("No se pudieron cargar las áreas:", err);
    }
  };

  const loadCursos = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await GetMyCourses();
      setCursos(data || []);
    } catch (err) {
      console.error("Error cargando cursos:", err);
      setError(err.message || "Error al cargar los cursos");
    } finally {
      setLoading(false);
    }
  };

  const getAreaLabel = (areaId) => {
    if (!areaId) return "N/A";
    const nombre = areasMap[String(areaId)];
    if (!nombre) return "N/A";
    return abbreviateAreaName(nombre);
  };

  if (!usuario) return <p className="loading-text">Cargando...</p>;

  return (
    <div className="verificar-cursos-container">
      <header className="verificar-cursos-header">
        <div className="header-top">
          <div className="header-title-section">
            <h2>
              <i className="bi bi-clipboard2-check-fill emoji-bounce" aria-hidden="true"></i> Mis
              Cursos Asignados
            </h2>
            <p className="header-subtitle">
              Cursos habilitados para tu red:{" "}
              <span className="area-asignada-pill">
                <i className="bi bi-diagram-3-fill" aria-hidden="true"></i>
                {getAreaLabel(usuario.areaId)}
              </span>
            </p>
          </div>
          <div className="header-buttons">
            <button
              type="button"
              className="btn-panel"
              onClick={() => navigate("/usuario")}
            >
              <i className="bi bi-house-door-fill" aria-hidden="true"></i> Panel de Usuario
            </button>
            <button
              type="button"
              className="btn-recargar"
              onClick={loadCursos}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise" aria-hidden="true"></i>{" "}
              {loading ? "Cargando..." : "Recargar"}
            </button>
          </div>
        </div>
      </header>

      <main className="verificar-cursos-main">
        {loading ? (
          <div className="loading-section">
            <div className="loading-spinner"></div>
            <p>Cargando tus cursos asignados...</p>
          </div>
        ) : error ? (
          <div className="error-section">
            <p className="error-message">
              <i className="bi bi-exclamation-triangle-fill" aria-hidden="true"></i>
              <span>{error}</span>
            </p>
            <div>
              <button
                type="button"
                className="notificacion-btn-danger"
                onClick={loadCursos}
              >
                <i className="bi bi-arrow-clockwise" aria-hidden="true"></i> Reintentar
              </button>
            </div>
          </div>
        ) : cursos.length === 0 ? (
          <div className="empty-section">
            <p>
              <i className="bi bi-inbox" aria-hidden="true"></i>
              <span>No tienes cursos asignados en tu área en este momento.</span>
            </p>
          </div>
        ) : (
          <div className="cursos-grid">
            {cursos.map((curso) => {
              const nivelClass = String(curso.nivel || "").toLowerCase();

              return (
                <div key={curso.id} className="curso-card">
                  <div className="curso-header">
                    <h3>{curso.nombre}</h3>
                    <span className={`nivel-badge nivel-${nivelClass}`}>
                      {curso.nivel}
                    </span>
                  </div>

                  <div className="curso-body">
                    <p className="curso-descripcion">{curso.descripcion}</p>

                    <div className="curso-info">
                      <div className="info-item">
                        <label>
                          <i className="bi bi-tag-fill" aria-hidden="true"></i> Categoría
                        </label>
                        <span>{curso.categoria}</span>
                      </div>
                      <div className="info-item">
                        <label>
                          <i className="bi bi-clock-fill" aria-hidden="true"></i> Duración
                        </label>
                        <span>{curso.duracion} horas</span>
                      </div>
                      <div className="info-item">
                        <label>
                          <i className="bi bi-diagram-3-fill" aria-hidden="true"></i> Área
                        </label>
                        <span>{getAreaLabel(curso.areaId)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="curso-footer">
                    <span className="fecha-creacion">
                      <i className="bi bi-calendar3" aria-hidden="true"></i> Creado:{" "}
                      {new Date(curso.created_at).toLocaleDateString("es-ES")}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}