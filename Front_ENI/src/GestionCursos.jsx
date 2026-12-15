import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "./config/api";
import GetAllCourses from "./services/Cursos/GetAllCourses";
import CreateCourse from "./services/Cursos/CreateCourse";
import UpdateCourse from "./services/Cursos/UpdateCourse";
import DeleteCourse from "./services/Cursos/DeleteCourse";
import GetCourseAreas from "./services/Cursos/GetCourseAreas";
import GetCourseEnrollments from "./services/Inscripciones/GetCourseEnrollments";
import { abbreviateAreaName } from "./utils/areaLabel";

export default function GestionCursos() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [areas, setAreas] = useState([]);
  const [areasSeleccionadas, setAreasSeleccionadas] = useState([]);
  const [areaSeleccionTemporal, setAreaSeleccionTemporal] = useState("");
  const [showEnrollments, setShowEnrollments] = useState(false);
  const [currentEnrollments, setCurrentEnrollments] = useState([]);
  const [currentCourseTitle, setCurrentCourseTitle] = useState("");
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    duracion: 0,
    categoria: "",
    nivel: "Básico",
    areaId: "",
    fechaInicio: "",
    fechaFin: "",
    tipoLanzamiento: "fecha",
    maxPersonas: 0,
    fechaCierreInscripcion: ""
  });

  const parseDateOnlyAsLocal = (value) => {
    if (!value) return null;

    const raw = String(value).trim().slice(0, 10);
    const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      const [, y, m, d] = match;
      return new Date(Number(y), Number(m) - 1, Number(d), 12, 0, 0);
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  const getAreaLabel = (areaId) => {
    if (!areaId) return "Sin área";
    const area = areas.find((item) => Number(item.id) === Number(areaId));
    if (!area) return "N/A";
    return abbreviateAreaName(area?.nombre || area?.name || area?.descripcion || "");
  };

  const formatDateLocal = (value, locale = "es-ES") => {
    const date = parseDateOnlyAsLocal(value);
    return date ? date.toLocaleDateString(locale) : "N/A";
  };

  useEffect(() => {
    const datosUsuario = JSON.parse(localStorage.getItem("usuario"));
    const token = localStorage.getItem("token");

    if (!token || !datosUsuario) {
      navigate("/login");
    } else if (datosUsuario.rol !== "Administrador") {
      navigate("/usuario");
    } else {
      setUsuario(datosUsuario);
      loadCursos();
      loadAreas();
    }
  }, [navigate]);

  const loadAreas = async () => {
    try {
      const response = await fetch(apiUrl("/api/areas"));
      const data = await response.json();
      setAreas(data.areas || data);
    } catch (error) {
      console.error("Error cargando áreas:", error);
    }
  };

  const loadCursos = async () => {
    try {
      const data = await GetAllCourses();
      setCursos(data);
    } catch (error) {
      console.error("Error cargando cursos:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.nombre ||
      !formData.descripcion ||
      !formData.categoria ||
      formData.duracion <= 0 ||
      areasSeleccionadas.length === 0
    ) {
      alert(
        "Por favor completa todos los campos requeridos correctamente. " +
          "La duración debe ser mayor a 0 y debes seleccionar al menos un área."
      );
      return;
    }

    try {
      const dataToSend = {
        ...formData,
        areaIds: areasSeleccionadas.map((a) => a.id)
      };

      if (editingCourse) {
        await UpdateCourse(editingCourse.id, dataToSend);
      } else {
        await CreateCourse(dataToSend);
      }

      setShowForm(false);
      setEditingCourse(null);
      setFormData({
        nombre: "",
        descripcion: "",
        duracion: 0,
        categoria: "",
        nivel: "Básico",
        areaId: "",
        fechaInicio: "",
        fechaFin: "",
        tipoLanzamiento: "fecha",
        maxPersonas: 0,
        fechaCierreInscripcion: ""
      });
      setAreasSeleccionadas([]);
      setAreaSeleccionTemporal("");
      loadCursos();
    } catch (error) {
      console.error("Error guardando curso:", error);
      alert(`Error al guardar el curso: ${error.message || "Error desconocido"}`);
    }
  };

  const handleEdit = async (curso) => {
    setEditingCourse(curso);
    setFormData({
      nombre: curso.nombre,
      descripcion: curso.descripcion,
      duracion: curso.duracion,
      categoria: curso.categoria,
      nivel: curso.nivel,
      areaId: curso.areaId,
      fechaInicio: curso.fechaInicio ? curso.fechaInicio.split("T")[0] : "",
      fechaFin: curso.fechaFin ? curso.fechaFin.split("T")[0] : "",
      tipoLanzamiento: curso.tipoLanzamiento || "fecha",
      maxPersonas: curso.maxPersonas || 0,
      fechaCierreInscripcion: curso.fechaCierreInscripcion ? curso.fechaCierreInscripcion.split("T")[0] : ""
    });

    try {
      const areasCurso = await GetCourseAreas(curso.id);
      if (Array.isArray(areasCurso) && areasCurso.length > 0) {
        setAreasSeleccionadas(areasCurso);
      } else if (curso.areaId) {
        const areaBase = areas.find((a) => a.id === curso.areaId);
        setAreasSeleccionadas(areaBase ? [areaBase] : []);
      } else {
        setAreasSeleccionadas([]);
      }
    } catch (error) {
      console.error("Error obteniendo áreas del curso:", error);
      if (curso.areaId) {
        const areaBase = areas.find((a) => a.id === curso.areaId);
        setAreasSeleccionadas(areaBase ? [areaBase] : []);
      } else {
        setAreasSeleccionadas([]);
      }
    }

    setAreaSeleccionTemporal("");
    setShowForm(true);
  };

  const handleDelete = async (cursoId) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este curso?")) {
      try {
        await DeleteCourse(cursoId);
        loadCursos();
      } catch (error) {
        console.error("Error eliminando curso:", error);
        alert(`Error al eliminar el curso: ${error.message || "Error desconocido"}`);
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const numericFields = ["duracion", "maxPersonas"];
    const processedValue = numericFields.includes(name) ? parseFloat(value) || 0 : value;

    setFormData({
      ...formData,
      [name]: processedValue
    });
  };

  const handleViewEnrollments = async (curso) => {
    try {
      const data = await GetCourseEnrollments(curso.id);
      setCurrentEnrollments(data.inscritos || []);
      setCurrentCourseTitle(curso.nombre);
      setShowEnrollments(true);
    } catch (error) {
      console.error("Error cargando inscritos:", error);
      alert("No se pudieron cargar los inscritos del curso");
    }
  };

  const abrirModalNuevoCurso = () => {
    setShowForm(true);
    setEditingCourse(null);
    setFormData({
      nombre: "",
      descripcion: "",
      duracion: 0,
      categoria: "",
      nivel: "Básico",
      areaId: "",
      fechaInicio: "",
      fechaFin: "",
      tipoLanzamiento: "fecha",
      maxPersonas: 0,
      fechaCierreInscripcion: ""
    });
    setAreasSeleccionadas([]);
    setAreaSeleccionTemporal("");
  };

  if (!usuario) return <p className="loading-text">Cargando...</p>;

  return (
    <div className="gestion-cursos-container">
      <header className="gestion-cursos-header">
        <div className="header-top">
          <div className="header-title-section">
            <h2>
              <i className="bi bi-journal-bookmark-fill emoji-bounce" aria-hidden="true"></i> Gestión de Cursos
            </h2>
            <p className="header-subtitle">Administra los cursos disponibles en la plataforma</p>
          </div>
          <div className="header-buttons">
            <button className="btn-panel" onClick={() => navigate("/admin")} type="button">
              <i className="bi bi-house-door-fill" aria-hidden="true"></i> Panel de Usuario
            </button>
            <button className="btn-anim" onClick={() => navigate("/upload-cursos")} type="button">
              <i className="bi bi-cloud-upload-fill" aria-hidden="true"></i> Carga masiva
            </button>
            <button className="btn-nuevo" onClick={abrirModalNuevoCurso} type="button">
              <i className="bi bi-plus-lg" aria-hidden="true"></i> Nuevo Curso
            </button>
          </div>
        </div>
      </header>

      <main className="gestion-cursos-main">
        {showForm && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>{editingCourse ? "Editar Curso" : "Crear Nuevo Curso"}</h3>
              <form onSubmit={handleSubmit} className="curso-form">
                <div className="form-group">
                  <label>Nombre del Curso:</label>
                  <input
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Descripción:</label>
                  <textarea
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleInputChange}
                    required
                    rows="3"
                    className="curso-textarea"
                    placeholder="Describe brevemente el contenido del curso..."
                  />
                </div>

                <div className="form-group">
                  <label>Duración (horas):</label>
                  <input
                    type="number"
                    name="duracion"
                    value={formData.duracion}
                    onChange={handleInputChange}
                    required
                    min="1"
                    step="0.5"
                    placeholder="Ej: 4, 7.5, 10"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Categoría:</label>
                    <select
                      name="categoria"
                      value={formData.categoria}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Seleccionar categoría</option>
                      <option value="Programación">Programación</option>
                      <option value="Idiomas">Idiomas</option>
                      <option value="Matemáticas">Matemáticas</option>
                      <option value="Ciencias">Ciencias</option>
                      <option value="Negocios">Negocios</option>
                      <option value="Arte">Arte</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Nivel:</label>
                    <select
                      name="nivel"
                      value={formData.nivel}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="Básico">Básico</option>
                      <option value="Intermedio">Intermedio</option>
                      <option value="Avanzado">Avanzado</option>
                    </select>
                  </div>
                </div>

                {/* Selector de áreas (múltiples) */}
                <div className="form-group">
                  <label>Áreas / Redes del curso:</label>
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
                      Agregar
                    </button>
                  </div>

                  {/* Lista de áreas seleccionadas */}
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
                </div>

                {/* Fechas del curso */}
                <div className="form-row">
                  <div className="form-group">
                    <label>
                      <i className="bi bi-calendar-event" aria-hidden="true"></i> Fecha de Inicio:
                    </label>
                    <input
                      type="date"
                      name="fechaInicio"
                      value={formData.fechaInicio}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>
                      <i className="bi bi-calendar-check" aria-hidden="true"></i> Fecha de Finalización:
                    </label>
                    <input
                      type="date"
                      name="fechaFin"
                      value={formData.fechaFin}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                {/* Tipo de lanzamiento */}
                <div className="form-group">
                  <label>
                    <i className="bi bi-rocket-takeoff" aria-hidden="true"></i> Tipo de Lanzamiento:
                  </label>
                  <select
                    name="tipoLanzamiento"
                    value={formData.tipoLanzamiento}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="fecha">Por Fecha de Cierre</option>
                    <option value="cantidad">Por Cantidad de Personas</option>
                    <option value="ambos">Ambos (Fecha y Cantidad)</option>
                  </select>
                </div>

                {/* Campos condicionales según tipo de lanzamiento */}
                {(formData.tipoLanzamiento === "fecha" || formData.tipoLanzamiento === "ambos") && (
                  <div className="form-group">
                    <label>
                      <i className="bi bi-calendar-x" aria-hidden="true"></i> Fecha de Cierre de Inscripción:
                    </label>
                    <input
                      type="date"
                      name="fechaCierreInscripcion"
                      value={formData.fechaCierreInscripcion}
                      onChange={handleInputChange}
                      required
                    />
                    <small className="form-hint">Los usuarios podrán inscribirse hasta esta fecha</small>
                  </div>
                )}

                {(formData.tipoLanzamiento === "cantidad" || formData.tipoLanzamiento === "ambos") && (
                  <div className="form-group">
                    <label>
                      <i className="bi bi-people-fill" aria-hidden="true"></i> Máximo de Personas:
                    </label>
                    <input
                      type="number"
                      name="maxPersonas"
                      value={formData.maxPersonas}
                      onChange={handleInputChange}
                      required
                      min="1"
                      placeholder="Ej: 30"
                    />
                    <small className="form-hint">El curso se cerrará al alcanzar este número de inscritos</small>
                  </div>
                )}

                <div className="form-actions">
                  <button type="submit" className="btn-guardar">
                    {editingCourse ? "Actualizar" : "Crear"} Curso
                  </button>
                  <button
                    type="button"
                    className="btn-cancelar"
                    onClick={() => {
                      setShowForm(false);
                      setEditingCourse(null);
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="cursos-section">
          <div className="section-header">
            <h3>Cursos Disponibles</h3>
            <div className="curso-count-badge">
              <span>{cursos.length}</span>
              <small>{cursos.length === 1 ? "curso" : "cursos"}</small>
            </div>
          </div>

          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Cargando cursos...</p>
            </div>
          ) : cursos.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <i className="bi bi-journal-x" aria-hidden="true"></i>
              </div>
              <h4>No hay cursos disponibles</h4>
              <p>Crea el primer curso para comenzar a gestionar tu catálogo educativo</p>
              <button className="btn-nuevo-empty" onClick={abrirModalNuevoCurso} type="button">
                <i className="bi bi-plus-lg" aria-hidden="true"></i> Crear Primer Curso
              </button>
            </div>
          ) : (
            <div className="cursos-grid">
              {cursos.map((curso) => (
                <div key={curso.id} className="curso-card">
                  <div className="curso-card-header">
                    <div className="curso-header-info">
                      <h4>{curso.nombre}</h4>
                      <span className={`categoria-badge categoria-${curso.categoria.toLowerCase().replace(/\s+/g, "-")}`}>
                        {curso.categoria}
                      </span>
                    </div>
                    <span className={`nivel-badge nivel-${curso.nivel.toLowerCase()}`}>
                      {curso.nivel}
                    </span>
                  </div>

                  <div className="curso-card-body">
                    <p className="curso-descripcion">{curso.descripcion}</p>
                    <div className="curso-info-grid">
                      <div className="info-item">
                        <i className="bi bi-clock-fill info-icon" aria-hidden="true"></i>
                        <div>
                          <span className="info-label">Duración</span>
                          <span className="info-value">{curso.duracion} horas</span>
                        </div>
                      </div>
                      <div className="info-item">
                        <i className="bi bi-building info-icon" aria-hidden="true"></i>
                        <div>
                          <span className="info-label">Área</span>
                          <span className="info-value">{getAreaLabel(curso.areaId)}</span>
                        </div>
                      </div>
                      {curso.fechaInicio && (
                        <div className="info-item">
                          <i className="bi bi-calendar-event info-icon" aria-hidden="true"></i>
                          <div>
                            <span className="info-label">Inicio</span>
                            <span className="info-value">{formatDateLocal(curso.fechaInicio, "es-ES")}</span>
                          </div>
                        </div>
                      )}
                      {curso.fechaFin && (
                        <div className="info-item">
                          <i className="bi bi-flag-fill info-icon" aria-hidden="true"></i>
                          <div>
                            <span className="info-label">Fin</span>
                            <span className="info-value">{formatDateLocal(curso.fechaFin, "es-ES")}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Contador de inscritos */}
                    <div className="curso-inscritos-box">
                      <div className="curso-inscritos-row">
                        <div className="curso-inscritos-label">
                          <i className="bi bi-people-fill" aria-hidden="true"></i>
                          <span>
                            <strong>Inscritos activos:</strong> {curso.inscritosActivos || 0}
                            {curso.maxPersonas ? ` / ${curso.maxPersonas}` : ""}
                          </span>
                        </div>
                        {curso.inscritosActivos > 0 && (
                          <button
                            className="btn-editar btn-ver-lista-sm"
                            onClick={() => handleViewEnrollments(curso)}
                            type="button"
                          >
                            Ver lista
                          </button>
                        )}
                      </div>
                      {curso.cuposDisponibles !== null && curso.cuposDisponibles === 0 && (
                        <span className="cupo-lleno-alerta">
                          <i className="bi bi-exclamation-triangle-fill" aria-hidden="true"></i> Cupo lleno
                        </span>
                      )}
                    </div>

                    {/* Badge de tipo de lanzamiento */}
                    {curso.tipoLanzamiento && (
                      <div className="curso-lanzamiento-wrap">
                        <span className={`lanzamiento-badge ${curso.tipoLanzamiento}`}>
                          {curso.tipoLanzamiento === "fecha" && (
                            <>
                              <i className="bi bi-calendar-x" aria-hidden="true"></i> Cierre:{" "}
                              {curso.fechaCierreInscripcion ? formatDateLocal(curso.fechaCierreInscripcion, "es-ES") : "N/A"}
                            </>
                          )}
                          {curso.tipoLanzamiento === "cantidad" && (
                            <>
                              <i className="bi bi-people-fill" aria-hidden="true"></i> Máx: {curso.maxPersonas || 0} personas
                            </>
                          )}
                          {curso.tipoLanzamiento === "ambos" && (
                            <>
                              <i className="bi bi-calendar-x" aria-hidden="true"></i> Cierre:{" "}
                              {curso.fechaCierreInscripcion ? formatDateLocal(curso.fechaCierreInscripcion, "es-ES") : "N/A"} |{" "}
                              <i className="bi bi-people-fill" aria-hidden="true"></i> Máx: {curso.maxPersonas || 0}
                            </>
                          )}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="curso-card-actions">
                    <button className="btn-editar" onClick={() => handleEdit(curso)} type="button">
                      <i className="bi bi-pencil-square" aria-hidden="true"></i> Editar
                    </button>
                    <button className="btn-eliminar" onClick={() => handleDelete(curso.id)} type="button">
                      <i className="bi bi-trash3-fill" aria-hidden="true"></i> Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Modal de inscritos */}
      {showEnrollments && (
        <div className="modal-overlay" onClick={() => setShowEnrollments(false)}>
          <div className="modal-content modal-content--wide" onClick={(e) => e.stopPropagation()}>
            <h3>
              <i className="bi bi-people-fill" aria-hidden="true"></i> Inscritos en: {currentCourseTitle}
            </h3>
            {currentEnrollments.length === 0 ? (
              <p className="modal-inscritos-empty">
                No hay inscritos activos en este curso.
              </p>
            ) : (
              <div>
                <div className="inscritos-summary-bar">
                  Total de inscritos: {currentEnrollments.length}
                </div>
                <div className="inscritos-table-wrapper">
                  <table className="inscritos-table">
                    <thead>
                      <tr>
                        <th>Nombre Completo</th>
                        <th>Correo Electrónico</th>
                        <th className="text-center">Fecha Inscripción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentEnrollments.map((inscripcion, index) => (
                        <tr key={inscripcion.id || index}>
                          <td className="inscrito-nombre">
                            {inscripcion.usuario.nombre} {inscripcion.usuario.apellido}
                          </td>
                          <td>{inscripcion.usuario.email}</td>
                          <td className="text-center">
                            {new Date(inscripcion.fecha_inscripcion).toLocaleDateString("es-ES", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric"
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            <div className="modal-footer-right">
              <button className="btn-cancelar" onClick={() => setShowEnrollments(false)} type="button">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}