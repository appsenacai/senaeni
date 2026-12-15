import { driver } from "driver.js";
import "driver.js/dist/driver.css";

const DEFAULT_CONFIG = {
  showProgress: true,
  progressText: "Paso {{current}} de {{total}}",
  showButtons: ["next", "previous", "close"],
  nextBtnText: "Siguiente →",
  prevBtnText: "← Anterior",
  doneBtnText: "Listo",
  popoverClass: "eni-driver-popover",
};

const getFirstExistingSelector = (selectors = []) => {
  if (!Array.isArray(selectors)) return null;
  return selectors.find((selector) => document.querySelector(selector)) || null;
};

const createStep = ({ selectors, popover }) => {
  const element = getFirstExistingSelector(selectors);
  if (!element) return null;
  return { element, popover };
};

const iniciarTour = (steps, doneText = "Entendido") => {
  const filteredSteps = (steps || []).filter(Boolean);

  if (!filteredSteps.length) {
    const driverObj = driver({
      ...DEFAULT_CONFIG,
      doneBtnText: doneText,
      steps: [
        {
          element: "body",
          popover: {
            title: "Ayuda del sistema",
            description: "No se encontraron elementos guiados para esta vista en este momento.",
            side: "bottom",
            align: "center",
          },
        },
      ],
    });
    driverObj.drive();
    return;
  }

  const driverObj = driver({
    ...DEFAULT_CONFIG,
    doneBtnText: doneText,
    steps: filteredSteps,
  });

  driverObj.drive();
};

// Tour para la página principal (Landing)
export const iniciarTourPrincipal = () => {
  iniciarTour(
    [
      createStep({
        selectors: [".principal-navbar"],
        popover: {
          title: "Plataforma ENI 360°",
          description: "Barra institucional de la Escuela Nacional de Instructores.",
          side: "bottom",
          align: "center",
        },
      }),
      createStep({
        selectors: [".hero-content .main-title", ".hero-content"],
        popover: {
          title: "Centro de Automatización Industrial",
          description: "Desde aquí accedes al portal de gestión de cursos y evidencias.",
          side: "bottom",
          align: "center",
        },
      }),
      createStep({
        selectors: [".btn-ingresar"],
        popover: {
          title: "Acceso al sistema",
          description: "Haz clic aquí para iniciar sesión con tus credenciales.",
          side: "top",
          align: "center",
        },
      }),
    ],
    "Entendido"
  );
};

// Tour para la página de Login
export const iniciarTourLogin = () => {
  iniciarTour(
    [
      createStep({
        selectors: [".login-form h2"],
        popover: {
          title: "Inicio de sesión",
          description: "Accede a la plataforma ENI 360° con tu cuenta institucional.",
          side: "bottom",
          align: "center",
        },
      }),
      createStep({
        selectors: ['input[name="email"]', "#login-email"],
        popover: {
          title: "Correo electrónico",
          description: "Ingresa el correo electrónico registrado en el sistema.",
          side: "bottom",
          align: "start",
        },
      }),
      createStep({
        selectors: ['input[name="password"]', "#login-password"],
        popover: {
          title: "Contraseña",
          description: "Escribe tu contraseña. Puedes usar el icono del ojo para verificarla.",
          side: "bottom",
          align: "start",
        },
      }),
      createStep({
        selectors: [".recaptcha-container"],
        popover: {
          title: "Verificación de seguridad",
          description: "Completa el reCAPTCHA para habilitar el botón de ingreso.",
          side: "top",
          align: "center",
        },
      }),
      createStep({
        selectors: ['button[type="submit"]'],
        popover: {
          title: "Ingresar",
          description: "Pulsa aquí una vez completados todos los campos.",
          side: "top",
          align: "center",
        },
      }),
    ],
    "Entendido"
  );
};

// Tour para la página de Registro
export const iniciarTourRegistro = () => {
  iniciarTour(
    [
      createStep({
        selectors: [".registro-form h2"],
        popover: {
          title: "Registro de usuario",
          description: "Crea una nueva cuenta de acceso en el sistema ENI.",
          side: "bottom",
          align: "center",
        },
      }),
      createStep({
        selectors: ['input[name="nombre"]', 'input[name="apellido"]'],
        popover: {
          title: "Datos personales",
          description: "Ingresa tu nombre y apellido completos.",
          side: "bottom",
          align: "start",
        },
      }),
      createStep({
        selectors: ['input[name="email"]', 'input[name="password"]'],
        popover: {
          title: "Credenciales de acceso",
          description: "Define tu correo electrónico y contraseña.",
          side: "bottom",
          align: "start",
        },
      }),
      createStep({
        selectors: ['select[name="codigoArea"]', ".registro-form select"],
        popover: {
          title: "Área o red de conocimiento",
          description: "Selecciona tu área correspondiente y, si eres administrador, el rol.",
          side: "bottom",
          align: "start",
        },
      }),
      createStep({
        selectors: [".recaptcha-container", ".registro-actions"],
        popover: {
          title: "Verificación y envío",
          description: "Completa el reCAPTCHA y pulsa Registrarse para finalizar.",
          side: "top",
          align: "center",
        },
      }),
    ],
    "Entendido"
  );
};

// Tour para el Panel de Administrador
export const iniciarTourAdmin = () => {
  iniciarTour(
    [
      createStep({
        selectors: [".admin-welcome", ".welcome-text"],
        popover: {
          title: "Panel de administración",
          description: "Desde aquí supervisas usuarios, cursos, notificaciones y monitoría.",
          side: "bottom",
          align: "center",
        },
      }),
      createStep({
        selectors: [".admin-header .header-buttons"],
        popover: {
          title: "Notificaciones y sesión",
          description: "Envía avisos por red, revisa tus notificaciones o cierra sesión.",
          side: "bottom",
          align: "end",
        },
      }),
      createStep({
        selectors: [".dashboard-grid"],
        popover: {
          title: "Módulos principales",
          description: "Accede a Gestión de Usuarios, Gestión de Cursos, Configuración y Monitoría.",
          side: "top",
          align: "center",
        },
      }),
    ],
    "Listo"
  );
};

// Tour para el Panel de Usuario / Formador
export const iniciarTourUsuario = () => {
  iniciarTour(
    [
      createStep({
        selectors: [".usuario-header .welcome-text", ".usuario-header"],
        popover: {
          title: "Panel principal",
          description: "Bienvenido a tu espacio de trabajo en ENI 360°.",
          side: "bottom",
          align: "start",
        },
      }),
      createStep({
        selectors: [".usuario-header .header-buttons"],
        popover: {
          title: "Barra superior simplificada",
          description:
            "En la barra superior solo encontrarás el acceso a Mis notificaciones (con contador sin leer) y el botón para Cerrar sesión.",
          side: "bottom",
          align: "end",
        },
      }),
      createStep({
        selectors: [".usuario-main--dashboard .dashboard-grid", ".dashboard-grid"],
        popover: {
          title: "4 accesos principales en el centro",
          description:
            "Toda tu gestión está centrada aquí: Mis Cursos Asignados (o Mis Inscripciones), Cursos Disponibles, Subir Evidencias y Configuración.",
          side: "top",
          align: "center",
        },
      }),
    ],
    "Listo"
  );
};

const toursPorRuta = {
  "/": iniciarTourPrincipal,
  "/login": iniciarTourLogin,
  "/register": iniciarTourRegistro,
  "/registro": iniciarTourRegistro,
  "/admin": iniciarTourAdmin,
  "/administrador": iniciarTourAdmin,
  "/usuario": iniciarTourUsuario,
  "/gestion-cursos": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".gestion-cursos-header h2"],
          popover: {
            title: "Gestión de cursos",
            description: "Administra el catálogo completo de cursos y sus cupos.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".btn-nuevo", ".header-buttons"],
          popover: {
            title: "Crear o importar cursos",
            description: "Usa estos botones para registrar un nuevo curso o hacer carga masiva.",
            side: "bottom",
            align: "start",
          },
        }),
        createStep({
          selectors: [".cursos-grid", ".gestion-cursos-main"],
          popover: {
            title: "Tarjetas de cursos",
            description: "Consulta inscritos, edita información o elimina cursos existentes.",
            side: "top",
            align: "center",
          },
        }),
      ],
      "Listo"
    ),
  "/gestion-usuarios": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".welcome-text", ".admin-welcome"],
          popover: {
            title: "Gestión de formadores",
            description: "Visualiza y administra los usuarios registrados en la plataforma.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".search-input", ".filtros-container"],
          popover: {
            title: "Búsqueda rápida",
            description: "Filtra formadores por nombre, correo o estado de cumplimiento.",
            side: "bottom",
            align: "start",
          },
        }),
        createStep({
          selectors: [".usuarios-table", ".tabla-container"],
          popover: {
            title: "Tabla de usuarios",
            description: "Edita datos, cambia roles o elimina registros desde las acciones.",
            side: "top",
            align: "center",
          },
        }),
      ],
      "Listo"
    ),
  "/upload-usuarios": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".bulk-card-header h3", ".welcome-text"],
          popover: {
            title: "Carga masiva de usuarios",
            description: "Sube archivos Excel (.xlsx, .xls) o CSV para registrar usuarios en lote.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: ["#file", ".bulk-form"],
          popover: {
            title: "Seleccionar archivo",
            description: "Elige la hoja de cálculo y súbela para ver el resumen de resultados.",
            side: "bottom",
            align: "start",
          },
        }),
      ],
      "Listo"
    ),
  "/bulk-upload": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".bulk-card-header h3", ".welcome-text"],
          popover: {
            title: "Carga masiva de usuarios",
            description: "Sube archivos Excel (.xlsx, .xls) o CSV para registrar usuarios en lote.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: ["#file", ".bulk-form"],
          popover: {
            title: "Seleccionar archivo",
            description: "Elige la hoja de cálculo y súbela para ver el resumen de resultados.",
            side: "bottom",
            align: "start",
          },
        }),
      ],
      "Listo"
    ),
  "/bulk-upload-courses": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".bulk-card-header h3", ".welcome-text"],
          popover: {
            title: "Carga masiva de cursos",
            description: "Importa cursos desde Excel y vincula formadores por red de conocimiento.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".bulk-checkbox-box", "#notificationMessage"],
          popover: {
            title: "Notificación automática",
            description: "Opcionalmente activa el aviso y redacta un mensaje para los vinculados.",
            side: "bottom",
            align: "start",
          },
        }),
      ],
      "Listo"
    ),
  "/cursos-disponibles": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".cursos-disponibles-header h2"],
          popover: {
            title: "Cursos disponibles",
            description: "Explora la oferta formativa habilitada para tu red.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".cursos-grid", ".curso-card"],
          popover: {
            title: "Tarjetas de curso",
            description: "Revisa nivel, duración, cupos disponibles y fecha de cierre.",
            side: "top",
            align: "center",
          },
        }),
        createStep({
          selectors: [".btn-inscribirse", ".notificacion-btn-danger"],
          popover: {
            title: "Inscripción",
            description: "Inscríbete a un curso activo o cancela tu inscripción cuando lo requieras.",
            side: "top",
            align: "center",
          },
        }),
      ],
      "Listo"
    ),
  "/verificar-mis-cursos": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".verificar-cursos-header h2"],
          popover: {
            title: "Mis cursos asignados",
            description: "Consulta los cursos asociados a tu área como formador.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".btn-recargar", ".header-buttons"],
          popover: {
            title: "Actualizar listado",
            description: "Pulsa Recargar para consultar las asignaciones más recientes.",
            side: "bottom",
            align: "start",
          },
        }),
        createStep({
          selectors: [".cursos-grid", ".curso-card"],
          popover: {
            title: "Detalle de cursos",
            description: "Verifica categoría, duración, área y fecha de creación.",
            side: "top",
            align: "center",
          },
        }),
      ],
      "Listo"
    ),
  "/notificaciones": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".notificacion-title"],
          popover: {
            title: "Enviar notificación por red",
            description: "Selecciona una o varias áreas y redacta el comunicado.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".input-control", ".form-group"],
          popover: {
            title: "Contenido y adjuntos",
            description: "Completa el asunto, mensaje y adjunta hasta 5 archivos PDF.",
            side: "bottom",
            align: "start",
          },
        }),
        createStep({
          selectors: [".notificacion-actions"],
          popover: {
            title: "Acciones",
            description: "Regresa al panel o envía la notificación a los destinatarios.",
            side: "top",
            align: "center",
          },
        }),
      ],
      "Listo"
    ),
  "/mis-notificaciones": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".notificacion-title"],
          popover: {
            title: "Mis notificaciones",
            description: "Consulta tus mensajes recibidos y el conteo de pendientes por leer.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".fecha-filtro-row"],
          popover: {
            title: "Filtro por fecha",
            description: "Filtra las notificaciones de un día específico o limpia la búsqueda.",
            side: "bottom",
            align: "start",
          },
        }),
        createStep({
          selectors: [".notificaciones-list", ".notificacion-item"],
          popover: {
            title: "Bandeja de mensajes",
            description: "Abre enlaces, descarga PDFs, marca como leída o elimina mensajes.",
            side: "top",
            align: "center",
          },
        }),
      ],
      "Listo"
    ),
  "/subir-evidencias": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".notificacion-title"],
          popover: {
            title: "Reporte de evidencias",
            description: "Registra el envío de tus evidencias de cumplimiento.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".evidencias-drive-box"],
          popover: {
            title: "Carpeta institucional en Drive",
            description: "Abre el enlace para subir tus archivos en tu carpeta correspondiente.",
            side: "bottom",
            align: "start",
          },
        }),
        createStep({
          selectors: [".evidencias-datos-grid", ".textarea-control"],
          popover: {
            title: "Datos precargados y descripción",
            description: "Verifica tus datos institucionales, añade una descripción y envía el reporte.",
            side: "top",
            align: "center",
          },
        }),
      ],
      "Listo"
    ),
  "/configuracion": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".config-header h2"],
          popover: {
            title: "Configuración",
            description: "Administra la seguridad de tu cuenta y las preferencias del sistema.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".config-main", ".config-section"],
          popover: {
            title: "Opciones disponibles",
            description: "Cambia tu contraseña o ajusta los parámetros de la interfaz.",
            side: "top",
            align: "center",
          },
        }),
      ],
      "Listo"
    ),
  "/monitoria": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".monitoria-header h2"],
          popover: {
            title: "Monitoría de formadores",
            description: "Supervisa el estado de cumplimiento y evidencias por formador.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".monitoria-filtros"],
          popover: {
            title: "Filtros y reporte Excel",
            description: "Filtra por estado o descarga el reporte consolidado en Excel.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".monitoria-grid", ".monitoria-card"],
          popover: {
            title: "Tarjetas de seguimiento",
            description: "Revisa evidencias pendientes, aprueba soportes o entra al detalle.",
            side: "top",
            align: "center",
          },
        }),
      ],
      "Listo"
    ),
  "/gestion-archivos": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".gestion-archivos-header h2"],
          popover: {
            title: "Gestión de archivos",
            description: "Revisa, aprueba o rechaza las evidencias cargadas por los usuarios.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".gestion-archivos-filtros"],
          popover: {
            title: "Filtrar por estado",
            description: "Alterna entre todos, pendientes, aprobados o rechazados.",
            side: "bottom",
            align: "start",
          },
        }),
        createStep({
          selectors: [".tabla-container"],
          popover: {
            title: "Control de archivos",
            description: "Cambia el estado directamente desde el selector o elimina registros.",
            side: "top",
            align: "center",
          },
        }),
      ],
      "Listo"
    ),
  "/reportes": () =>
    iniciarTour(
      [
        createStep({
          selectors: [".welcome-text", ".reportes-content"],
          popover: {
            title: "Sistema de reportes",
            description: "Genera y consulta reportes de actividad del sistema.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".estadisticas-grid", ".estadistica-card"],
          popover: {
            title: "Métricas rápidas",
            description: "Visualiza totales de reportes, estados y descargas.",
            side: "top",
            align: "center",
          },
        }),
        createStep({
          selectors: [".reportes-grid", ".reporte-card"],
          popover: {
            title: "Lista de reportes",
            description: "Abre detalles o descarga el reporte seleccionado.",
            side: "top",
            align: "center",
          },
        }),
      ],
      "Listo"
    ),
};

export const iniciarTourPorRuta = (pathname = "") => {
  if (pathname.startsWith("/detalles-formador/")) {
    iniciarTour(
      [
        createStep({
          selectors: [".detalles-header h1"],
          popover: {
            title: "Ficha del formador",
            description: "Consulta la información general, cursos y evidencias del formador.",
            side: "bottom",
            align: "start",
          },
        }),
        createStep({
          selectors: [".info-grid"],
          popover: {
            title: "Datos institucionales",
            description: "Verifica área, teléfono, rol y fecha de registro.",
            side: "bottom",
            align: "center",
          },
        }),
        createStep({
          selectors: [".detalles-stats-grid"],
          popover: {
            title: "Resumen estadístico",
            description: "Visualiza el balance de evidencias aprobadas, pendientes y rechazadas.",
            side: "top",
            align: "center",
          },
        }),
      ],
      "Listo"
    );
    return;
  }

  const iniciar = toursPorRuta[pathname];

  if (typeof iniciar !== "function") {
    iniciarTour(
      [
        {
          element: "body",
          popover: {
            title: "Ayuda del sistema",
            description: "Esta vista no tiene un tour definido por ahora.",
            side: "bottom",
            align: "center",
          },
        },
      ],
      "Entendido"
    );
    return;
  }

  iniciar();
};