import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DeleteUsers from "../../services/Usuarios/DeleteUsers";
import GetAllUsers from "../../services/Usuarios/GetAllUsers";
import "../../styles/pages/admin/GestionUsuarios.css";

export default function GestionUsuarios() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filtro, setFiltro] = useState("");
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    rol: "Formador",
    estado: "Activo"
  });

  // Función de verificación de autenticación
  const verificarAutenticacion = useCallback(() => {
    const datosUsuario = JSON.parse(localStorage.getItem("usuario"));
    const token = localStorage.getItem("token");

    if (!token || !datosUsuario) {
      navigate("/login");
      return false;
    } else if (datosUsuario.rol !== "Administrador") {
      navigate("/usuario");
      return false;
    } else {
      setUsuario(datosUsuario);
      return true;
    }
  }, [navigate]);

  useEffect(() => {
    const autenticado = verificarAutenticacion();
    if (autenticado) {
      cargarUsuarios();
    }
  }, [verificarAutenticacion]);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const usuariosArray = await GetAllUsers();
      setUsuarios(usuariosArray);
    } catch (error) {
      console.error("Error cargando usuarios:", error);
      alert("No se pudieron cargar los usuarios");
    } finally {
      setLoading(false);
    }
  };

  const filtrarUsuarios = usuarios
    .filter(usuarioItem => usuarioItem.rol === "Formador" || usuarioItem.perfil === "Formador")
    .filter(usuarioItem =>
      usuarioItem.nombre.toLowerCase().includes(filtro.toLowerCase()) ||
      usuarioItem.email.toLowerCase().includes(filtro.toLowerCase())
    );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (usuarioEditando) {
      setUsuarios(prev => prev.map(u =>
        u.id === usuarioEditando.id
          ? { ...u, ...formData }
          : u
      ));
    } else {
      const nuevoUsuario = {
        id: Date.now(),
        ...formData,
        fechaRegistro: new Date().toISOString().split("T")[0]
      };
      setUsuarios(prev => [...prev, nuevoUsuario]);
    }

    setMostrarFormulario(false);
    setUsuarioEditando(null);
    setFormData({
      nombre: "",
      email: "",
      rol: "Formador",
      estado: "Activo"
    });
  };

  const editarUsuario = (usuarioItem) => {
    setUsuarioEditando(usuarioItem);
    setFormData({
      nombre: usuarioItem.nombre,
      email: usuarioItem.email,
      rol: usuarioItem.rol,
      estado: usuarioItem.estado
    });
    setMostrarFormulario(true);
  };

  const eliminarUsuario = async (id) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este usuario?")) {
      try {
        await DeleteUsers(id);
        setUsuarios(prev => prev.filter(u => u.id !== id));
      } catch (error) {
        console.error("Error eliminando usuario:", error);
        alert("No se pudo eliminar el usuario en el servidor");
      }
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    localStorage.removeItem("requiereCambioPassword");
    navigate("/login");
  };

  const volverAlPanel = () => {
    navigate("/administrador");
  };

  if (!usuario) return <p className="loading-text">Cargando...</p>;

  return (
    <div className="admin-container">
      <header className="admin-header">
        <div className="admin-top">
          <div className="admin-welcome">
            <h2 className="welcome-text">
              Gestión de Formadores
              <i className="bi bi-person-badge emoji-bounce" aria-hidden="true"></i>
            </h2>
          </div>

          <button
            className="menu-toggle"
            type="button"
            aria-label="Abrir o cerrar menú"
            onClick={() => setMenuAbierto((prev) => !prev)}
          >
            <i className={`bi ${menuAbierto ? "bi-x-lg" : "bi-list"}`} aria-hidden="true"></i>
          </button>

          <div className={`header-buttons ${menuAbierto ? "active" : ""}`}>
            <button
              className="btn-panel"
              onClick={volverAlPanel}
              type="button"
            >
              <i className="bi bi-house-door-fill" aria-hidden="true"></i> Panel de Usuario
            </button>

            <button
              className="btn-anim"
              onClick={() => navigate("/upload-usuarios")}
              type="button"
            >
              <i className="bi bi-cloud-upload-fill" aria-hidden="true"></i>
              <span>Carga masiva</span>
            </button>

            <button
              className="btn-anim btn-cerrar"
              onClick={cerrarSesion}
              type="button"
            >
              <i className="bi bi-box-arrow-right" aria-hidden="true"></i>
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="gestion-content">
          {/* Barra de búsqueda y filtros */}
          <div className="filtros-container">
            <div className="search-bar">
              <input
                type="text"
                placeholder="Buscar formadores por nombre o correo..."
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
                className="search-input"
              />
              <i className="bi bi-search search-icon" aria-hidden="true"></i>
            </div>

            <div className="filtros-stats">
              <span className="stat-badge">
                <i className="bi bi-people-fill" aria-hidden="true"></i> Total Formadores:{" "}
                {usuarios.filter(u => u.rol === "Formador").length}
              </span>
            </div>
          </div>

          {/* Tabla de formadores */}
          <div className="tabla-container">
            {loading ? (
              <div className="tabla-estado-vacio">
                <p><i className="bi bi-hourglass-split" aria-hidden="true"></i> Cargando formadores...</p>
              </div>
            ) : filtrarUsuarios.length === 0 ? (
              <div className="tabla-estado-vacio">
                <p><i className="bi bi-person-x" aria-hidden="true"></i> No hay formadores para mostrar</p>
              </div>
            ) : (
              <table className="usuarios-table">
                <thead>
                  <tr>
                    <th><i className="bi bi-person-fill" aria-hidden="true"></i> Formador</th>
                    <th><i className="bi bi-envelope-fill" aria-hidden="true"></i> Email</th>
                    <th className="text-center"><i className="bi bi-shield-lock-fill" aria-hidden="true"></i> Estado clave / evidencia</th>
                    <th className="text-center"><i className="bi bi-gear-fill" aria-hidden="true"></i> Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrarUsuarios.map((usuarioItem) => (
                    <tr key={usuarioItem.id}>
                      <td className="usuario-nombre-cell">
                        {usuarioItem.nombre}
                      </td>
                      <td className="usuario-email-cell">
                        {usuarioItem.email}
                      </td>
                      <td className="text-center">
                        <div className="badges-stack">
                          <span
                            className={`pill-estado ${
                              usuarioItem.requiereCambioPassword
                                ? "pill-estado--warning"
                                : "pill-estado--ok"
                            }`}
                          >
                            {usuarioItem.requiereCambioPassword ? "Temporal pendiente" : "Actualizada"}
                          </span>

                          {usuarioItem.estadoEvidencia && usuarioItem.estadoEvidencia !== "sin_curso" && (
                            <span
                              className={`pill-estado ${
                                usuarioItem.estadoEvidencia === "pendiente" ||
                                usuarioItem.estadoEvidencia === "rechazado"
                                  ? "pill-estado--danger"
                                  : usuarioItem.estadoEvidencia === "pendiente_revision"
                                    ? "pill-estado--warning"
                                    : "pill-estado--ok"
                              }`}
                            >
                              {usuarioItem.estadoEvidencia === "pendiente" &&
                                `Pendiente evidencia${
                                  usuarioItem.diasEnDeuda !== null && usuarioItem.diasEnDeuda !== undefined
                                    ? ` (${usuarioItem.diasEnDeuda} días)`
                                    : ""
                                }`}
                              {usuarioItem.estadoEvidencia === "pendiente_revision" && "Evidencia en revisión"}
                              {usuarioItem.estadoEvidencia === "rechazado" && "Evidencia rechazada"}
                              {usuarioItem.estadoEvidencia === "al-dia" && "Evidencia al día"}
                            </span>
                          )}

                          {usuarioItem.estadoEvidencia === "sin_curso" && (
                            <span className="pill-estado pill-estado--neutral">
                              Sin curso asignado
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="tabla-acciones">
                          <button
                            className="btn-accion editar"
                            onClick={() => editarUsuario(usuarioItem)}
                            type="button"
                          >
                            <i className="bi bi-pencil-square" aria-hidden="true"></i> Editar
                          </button>
                          <button
                            className="btn-accion eliminar"
                            onClick={() => eliminarUsuario(usuarioItem.id)}
                            type="button"
                          >
                            <i className="bi bi-trash3-fill" aria-hidden="true"></i> Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>

      {/* Modal de formulario */}
      {mostrarFormulario && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{usuarioEditando ? "Editar Formador" : "Nuevo Formador"}</h3>
              <button
                className="close-btn"
                onClick={() => {
                  setMostrarFormulario(false);
                  setUsuarioEditando(null);
                  setFormData({
                    nombre: "",
                    email: "",
                    rol: "Formador",
                    estado: "Activo"
                  });
                }}
                type="button"
              >
                <i className="bi bi-x-lg" aria-hidden="true"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="usuario-form">
              <div className="form-group">
                <label htmlFor="nombre">Nombre:</label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email:</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="rol">Rol:</label>
                <select
                  id="rol"
                  name="rol"
                  value={formData.rol}
                  onChange={handleInputChange}
                >
                  <option value="Formador">Formador</option>
                  <option value="Usuario">Usuario</option>
                  <option value="Editor">Editor</option>
                  <option value="Administrador">Administrador</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="estado">Estado:</label>
                <select
                  id="estado"
                  name="estado"
                  value={formData.estado}
                  onChange={handleInputChange}
                >
                  <option value="Activo">Activo</option>
                  <option value="Inactivo">Inactivo</option>
                </select>
              </div>

              <div className="form-buttons">
                <button type="submit" className="btn-guardar">
                  {usuarioEditando ? "Actualizar" : "Crear"} Formador
                </button>
                <button
                  type="button"
                  className="btn-cancelar"
                  onClick={() => setMostrarFormulario(false)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="admin-footer">
        Panel ENI © {new Date().getFullYear()} - Gestión de Formadores
      </footer>
    </div>
  );
}