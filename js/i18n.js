// Localización: idiomas disponibles, detección, carga con respaldo y formateo.
//
// Añadir un idioma:
//   1. Copia js/data/en.js a js/data/<código>.js y traduce los textos.
//   2. Añade el código a LANGUAGES.
//   3. Añádelo a los <link rel="alternate" hreflang> de index.html y a sitemap.xml.

export const LANGUAGES = ["es", "en"];
export const DEFAULT_LANG = "es";

const STORAGE_KEY = "lang";
const cache = new Map();

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

/** Prioridad: ?lang= en la URL → elección guardada → idioma del navegador → por defecto. */
export function detectLang() {
  const fromUrl = new URLSearchParams(location.search).get("lang");
  if (LANGUAGES.includes(fromUrl)) return fromUrl;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LANGUAGES.includes(saved)) return saved;
  } catch {}

  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = tag?.toLowerCase().split("-")[0];
    if (LANGUAGES.includes(base)) return base;
  }
  return DEFAULT_LANG;
}

export function saveLang(lang) {
  try { localStorage.setItem(STORAGE_KEY, lang); } catch {}
}

function importLang(lang) {
  if (!cache.has(lang)) {
    cache.set(lang, import(`./data/${lang}.js`).then((m) => m.default));
  }
  return cache.get(lang);
}

/**
 * Fusión profunda: las claves que falten en `override` se toman de `base`.
 * Los arrays se sustituyen enteros (cada idioma define sus propias listas).
 */
function mergeWithFallback(base, override, lang, path = "") {
  const out = { ...base };
  for (const key of Object.keys(base)) {
    const here = path ? `${path}.${key}` : key;
    if (!(key in override)) {
      console.warn(`[i18n] "${lang}" no define "${here}"; se usa "${DEFAULT_LANG}".`);
      continue;
    }
    out[key] =
      isPlainObject(base[key]) && isPlainObject(override[key])
        ? mergeWithFallback(base[key], override[key], lang, here)
        : override[key];
  }
  // Claves extra que solo existen en el idioma activo
  for (const key of Object.keys(override)) if (!(key in base)) out[key] = override[key];
  return out;
}

export async function loadLang(lang) {
  const base = await importLang(DEFAULT_LANG);
  if (lang === DEFAULT_LANG) return base;
  try {
    return mergeWithFallback(base, await importLang(lang), lang);
  } catch (err) {
    console.error(`[i18n] No se pudo cargar "${lang}":`, err);
    return base;
  }
}

/** Sustituye {variables} en un texto. Las desconocidas se dejan tal cual. */
export function format(str, vars = {}) {
  return String(str ?? "").replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}

/** Lee una ruta tipo "profile.cv.buttonText" de un objeto. */
export function get(obj, path) {
  return path.split(".").reduce((o, k) => o?.[k], obj);
}

/** Nombre de un idioma en su propio idioma ("español", "English"). */
export function languageName(code) {
  try {
    const name = new Intl.DisplayNames([code], { type: "language" }).of(code);
    return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
  } catch {
    return code.toUpperCase();
  }
}
