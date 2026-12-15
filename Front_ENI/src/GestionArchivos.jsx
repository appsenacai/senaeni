import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "./config/api";

export default function GestionArchivos() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [archivos, setArchivos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState("todos");

  useEffect(() => {
    const datosUsuario = JSON.parse(localStorage.getItem("usuario") || "{}");
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setUsuario(datosUsuario);
    obtenerArchivos(datosUsuario, token);
  }, [navigate]);

  const obtenerArchivos = async (usuarioData, token) => {
    try {
      setCargando(true);

      const endpoint =
        usuarioData.rol === "Administrador"
          ? apiUrl("/api/archivos")
          : apiUrl(`/api/archivos/usuario/${usuarioData.id}`);

      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        setArchivos(data.data || []);
      } else {
        console.error("Error al obtener archivos:", data.message);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setCargando(false);
    }
  };

  const actualizarEstado = async (archivoId, nuevoEstado) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(apiUrl(`/api/archivos/${archivoId}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          estado: nuevoEstado,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setArchivos((prev) =>
          prev.map((a) =>
            a.id === archivoId ? { ...a, estado: nuevoEstado } : a
          )
        );
        alert("Estado actualizado correctamente");
      } else {
        alert("Error al actualizar: " + data.message);
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error al actualizar el estado");
    }
  };

  const eliminarArchivo = async (archivoId) => {
    if (!window.confirm("¿Estás seguro de que deseas eliminar este archivo?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(apiUrl(`/api/archivos/${archivoId}`), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        setArchivos((prev) => prev.filter((a) => a.id !== archivoId));
        alert("Archivo eliminado correctamente");
      } else {
        alert("Error al eliminar: " + data.message);
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error al eliminar el archivo");
    }
  };

  const archivosFiltrados =
    filtroEstado === "todos"
      ? archivos
      : archivos.filter((a) => a.estado === filtroEstado);

  const getEstadoInfo = (estado) => {
    const estilos = {
      pendiente: {
        texto: "Pendiente",
        clase: "pill-estado--warning",
        icono: "bi-hourglass-split",
      },
      aprobado: {
        texto: "Aprobado",
        clase: "pill-estado--ok",
        icono: "bi-check-circle-fill",
      },
      rechazado: {
        texto: "Rechazado",
        clase: "pill-estado--danger",
        icono: "bi-x-circle-fill",
      },
    };
    return (
      estilos[estado] || {
        texto: estado || "Sin estado",
        clase: "pill-estado--neutral",
        icono: "bi-info-circle-fill",
      }
    );
  };

  if (!usuario) return <p className="loading-text">Cargando...</p>;

  const esAdmin = usuario.rol === "Administrador";

  return (
    <div className="gestion-archivos-container">
      <header className="gestion-archivos-header">
        <div className="header-top">
          <div>
            <h2>
              <i className="bi bi-folder-fill emoji-bounce" aria-hidden="true"></i>{" "}
              Gestión de Archivos
            </h2>
            <p className="header-subtitle">
              Revisión, aprobación y control de evidencias cargadas en la plataforma
            </p>
          </div>
          <div className="header-buttons">
            <button
              type="button"
              className="btn-panel"
              onClick={() => navigate(esAdmin ? "/administrador" : "/usuario")}
            >
              <i className="bi bi-house-door-fill" aria-hidden="true"></i> Panel de Usuario
            </button>
          </div>
        </div>
      </header>

      <main className="gestion-archivos-main">
        <div className="gestion-archivos-filtros">
          <span className="gestion-archivos-filtros-label">
            <i className="bi bi-funnel-fill" aria-hidden="true"></i> Filtrar por estado:
          </span>
          <div className="gestion-archivos-filtros-group">
            <button
              type="button"
              className={`filtro-btn ${filtroEstado === "todos" ? "activo" : ""}`}
              onClick={() => setFiltroEstado("todos")}
            >
              <i className="bi bi-list-ul" aria-hidden="true"></i> Todos ({archivos.length})
            </button>
            <button
              type="button"
              className={`filtro-btn pendiente ${filtroEstado === "pendiente" ? "activo" : ""}`}
              onClick={() => setFiltroEstado("pendiente")}
            >
              <i className="bi bi-hourglass-split" aria-hidden="true"></i> Pendientes (
              {archivos.filter((a) => a.estado === "pendiente").length})
            </button>
            <button
              type="button"
              className={`filtro-btn ok ${filtroEstado === "aprobado" ? "activo" : ""}`}
              onClick={() => setFiltroEstado("aprobado")}
            >
              <i className="bi bi-check-circle-fill" aria-hidden="true"></i> Aprobados (
              {archivos.filter((a) => a.estado === "aprobado").length})
            </button>
            <button
              type="button"
              className={`filtro-btn rechazado ${filtroEstado === "rechazado" ? "activo" : ""}`}
              onClick={() => setFiltroEstado("rechazado")}
            >
              <i className="bi bi-x-circle-fill" aria-hidden="true"></i> Rechazados (
              {archivos.filter((a) => a.estado === "rechazado").length})
            </button>
          </div>
        </div>

        {cargando ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Cargando archivos...</p>
          </div>
        ) : archivosFiltrados.length === 0 ? (
          <div className="tabla-container">
            <p className="tabla-estado-vacio">
              <i className="bi bi-inbox" aria-hidden="true"></i> No hay archivos para mostrar
              con el filtro seleccionado.
            </p>
          </div>
        ) : (
          <div className="tabla-container">
            <table className="usuarios-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Usuario</th>
                  <th>Tipo</th>
                  <th>Tamaño</th>
                  <th className="text-center">Estado</th>
                  <th>Fecha</th>
                  {esAdmin && <th className="text-center">Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {archivosFiltrados.map((archivo) => {
                  const estadoInfo = getEstadoInfo(archivo.estado);
                  return (
                    <tr key={archivo.id}>
                      <td>{archivo.id}</td>
                      <td className="usuario-nombre-cell">{archivo.nombre}</td>
                      <td className="usuario-email-cell">
                        {archivo.usuario?.nombre || "N/A"}
                      </td>
                      <td>{archivo.tipo}</td>
                      <td>{(archivo.tamaño / 1024).toFixed(2)} KB</td>
                      <td className="text-center">
                        <span className={`pill-estado ${estadoInfo.clase}`}>
                          <i className={`bi ${estadoInfo.icono}`} aria-hidden="true"></i>{" "}
                          {estadoInfo.texto}
                        </span>
                      </td>
                      <td>{new Date(archivo.fechaCarga).toLocaleDateString("es-CO")}</td>
                      {esAdmin && (
                        <td className="text-center">
                          <div className="tabla-acciones">
                            <select
                              value={archivo.estado}
                              onChange={(e) =>
                                actualizarEstado(archivo.id, e.target.value)
                              }
                              className="estado-select"
                              aria-label={`Cambiar estado de ${archivo.nombre}`}
                            >
                              <option value="pendiente">Pendiente</option>
                              <option value="aprobado">Aprobado</option>
                              <option value="rechazado">Rechazado</option>
                            </select>
                            <button
                              type="button"
                              className="notificacion-btn-danger"
                              onClick={() => eliminarArchivo(archivo.id)}
                            >
                              <i className="bi bi-trash3-fill" aria-hidden="true"></i> Eliminar
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}