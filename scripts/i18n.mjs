// Utilidades de localización para el build (Node).

import { pathToFileURL } from "node:url";
import { join } from "node:path";

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

/** Carga content/<lang>.js. */
export async function loadContent(rootDir, lang) {
  const url = pathToFileURL(join(rootDir, "content", `${lang}.js`));
  url.searchParams.set("t", Date.now()); // evita la caché de import() en modo dev
  return (await import(url.href)).default;
}

/**
 * Compara la forma de un idioma con la del idioma por defecto.
 * Devuelve una lista de errores legibles: claves que faltan o sobran.
 * Los arrays pueden tener distinta longitud; se compara cada elemento con el del mismo índice.
 */
export function shapeErrors(base, other, path = "") {
  const errors = [];
  if (isPlainObject(base)) {
    if (!isPlainObject(other)) return [`${path || "(raíz)"}: debería ser un objeto`];
    for (const key of Object.keys(base)) {
      const here = path ? `${path}.${key}` : key;
      if (!(key in other)) errors.push(`falta "${here}"`);
      else errors.push(...shapeErrors(base[key], other[key], here));
    }
    for (const key of Object.keys(other)) {
      if (!(key in base)) errors.push(`sobra "${path ? `${path}.${key}` : key}"`);
    }
  } else if (Array.isArray(base)) {
    if (!Array.isArray(other)) return [`${path}: debería ser una lista`];
    const ref = base.find(isPlainObject);
    other.forEach((item, i) => {
      const model = isPlainObject(base[i]) ? base[i] : ref;
      if (model && isPlainObject(item)) {
        // Claves opcionales: las que no están en todos los elementos del idioma base
        errors.push(...shapeErrors(model, item, `${path}[${i}]`).filter((e) => !e.startsWith("sobra")));
      }
    });
  }
  return errors;
}

/** Sustituye {variables}. Las desconocidas se dejan tal cual (el build las detecta). */
export function format(str, vars = {}) {
  return String(str ?? "").replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}

/** Lee una ruta tipo "profile.cv.buttonText". */
export function get(obj, path) {
  return path.split(".").reduce((o, k) => o?.[k], obj);
}

/** Nombre de un idioma en su propio idioma ("Español", "English"). */
export function languageName(code) {
  try {
    const name = new Intl.DisplayNames([code], { type: "language" }).of(code);
    return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
  } catch {
    return code.toUpperCase();
  }
}

/** "es-ES" → "es_ES" (formato de og:locale). */
export const ogLocale = (locale) => locale.replace("-", "_");
