import heroDark from "../assets/icons/hero-automatizacion.svg";
import heroLight from "../assets/icons/hero-automatizacion-light.svg";
import logoDefault from "../assets/images/eni360-logo.svg";
import logoClaro from "../assets/images/eni360-logo-claro.svg";

const CONFIG_STORAGE_KEY = "configuracion";

export const DEFAULT_CONFIG = {
  tamanoLetra: "mediano",
  tema: "claro",
  notificaciones: true,
  idioma: "español",
};

const FONT_SIZE_MAP = {
  pequeno: "14px",
  mediano: "16px",
  grande: "18px",
  "muy-grande": "20px",
};

/**
 * Reads persisted user appearance/preferences from localStorage safely.
 */
export function getStoredConfig() {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_CONFIG, ...(parsed && typeof parsed === "object" ? parsed : {}) };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

/**
 * Applies theme attribute and root font size to documentElement.
 */
export function applyTheme(config = DEFAULT_CONFIG) {
  const root = document.documentElement;
  const tema = config?.tema === "oscuro" ? "oscuro" : "claro";
  root.setAttribute("data-theme", tema);
  root.style.fontSize = FONT_SIZE_MAP[config?.tamanoLetra] || "16px";
}

/**
 * Persists configuration to localStorage and applies it immediately.
 */
export function saveConfig(config) {
  const merged = { ...DEFAULT_CONFIG, ...config };
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(merged));
  applyTheme(merged);
  return merged;
}

/**
 * Initializes saved theme and font size on application startup.
 */
export function initTheme() {
  const stored = getStoredConfig();
  applyTheme(stored);
  return stored;
}

function getActiveTheme() {
  return document.documentElement.getAttribute("data-theme") || getStoredConfig().tema;
}

/**
 * Returns the hero background asset matching the active theme.
 */
export function getHeroBackground() {
  return getActiveTheme() === "oscuro" ? heroDark : heroLight;
}

/**
 * Returns the brand logo asset matching the active theme.
 */
export function getBrandLogo() {
  return getActiveTheme() === "oscuro" ? logoClaro : logoDefault;
}
