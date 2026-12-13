// Localization helpers for the build (Node).

import { pathToFileURL } from "node:url";
import { join } from "node:path";

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

/** Loads content/<lang>.js. */
export async function loadContent(rootDir, lang) {
  const url = pathToFileURL(join(rootDir, "content", `${lang}.js`));
  url.searchParams.set("t", Date.now()); // bypass the import() cache in dev mode
  return (await import(url.href)).default;
}

/**
 * Compares the shape of a language with the default language.
 * Returns a list of readable errors: missing or extra keys.
 * Arrays may differ in length; each item is compared with the one at the same index.
 */
export function shapeErrors(base, other, path = "") {
  const errors = [];
  if (isPlainObject(base)) {
    if (!isPlainObject(other)) return [`${path || "(root)"}: should be an object`];
    for (const key of Object.keys(base)) {
      const here = path ? `${path}.${key}` : key;
      if (!(key in other)) errors.push(`missing "${here}"`);
      else errors.push(...shapeErrors(base[key], other[key], here));
    }
    for (const key of Object.keys(other)) {
      if (!(key in base)) errors.push(`extra "${path ? `${path}.${key}` : key}"`);
    }
  } else if (Array.isArray(base)) {
    if (!Array.isArray(other)) return [`${path}: should be a list`];
    const ref = base.find(isPlainObject);
    other.forEach((item, i) => {
      const model = isPlainObject(base[i]) ? base[i] : ref;
      if (model && isPlainObject(item)) {
        // Optional keys: those not present in every item of the base language
        errors.push(...shapeErrors(model, item, `${path}[${i}]`).filter((e) => !e.startsWith("extra")));
      }
    });
  }
  return errors;
}

/** Replaces {variables}. Unknown ones are left as is (the build detects them). */
export function format(str, vars = {}) {
  return String(str ?? "").replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}

/** Reads a path such as "profile.cv.buttonText". */
export function get(obj, path) {
  return path.split(".").reduce((o, k) => o?.[k], obj);
}

/** Name of a language in that language ("Español", "English"). */
export function languageName(code) {
  try {
    const name = new Intl.DisplayNames([code], { type: "language" }).of(code);
    return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
  } catch {
    return code.toUpperCase();
  }
}

/** "es-ES" → "es_ES" (og:locale format). */
export const ogLocale = (locale) => locale.replace("-", "_");
