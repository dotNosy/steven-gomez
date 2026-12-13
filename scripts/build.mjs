// Genera la web estática en dist/:
//   dist/index.html          idioma por defecto (el primero de site.config.js)
//   dist/<lang>/index.html   resto de idiomas
//   dist/404.html           página de error (bilingüe)
//   dist/sitemap.xml, dist/robots.txt
//   dist/css, js, assets, favicon.svg (copiados de src/)
//
// Uso: npm run build   (falla con código 1 si hay errores de contenido)

import { readFile, writeFile, mkdir, rm, cp } from "node:fs/promises";
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { JSDOM } from "jsdom";
import { loadContent, shapeErrors } from "./i18n.mjs";
import { createContext, renderPage, renderNotFound, pageUrl } from "./render.mjs";
import { cardData, fingerprint } from "./og.mjs";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const SRC = join(ROOT, "src");
const DIST = join(ROOT, "dist");

async function loadConfig() {
  const url = pathToFileURL(join(ROOT, "site.config.js"));
  url.searchParams.set("t", Date.now());
  const config = (await import(url.href)).default;
  if (!config.baseUrl?.endsWith("/")) throw new Error('site.config.js: "baseUrl" debe terminar en "/".');
  if (!config.languages?.length) throw new Error('site.config.js: "languages" no puede estar vacío.');
  return config;
}

/** Fecha del último commit (YYYY-MM-DD) para el lastmod del sitemap; si no hay git, hoy. */
function lastModified() {
  try {
    return execFileSync("git", ["log", "-1", "--format=%cs"], { cwd: ROOT, encoding: "utf8" }).trim();
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function sitemapXml(page, lastmod) {
  const alternates = [...page.languages, "x-default"]
    .map((code) => {
      const href = pageUrl(page, code === "x-default" ? page.defaultLang : code);
      return `    <xhtml:link rel="alternate" hreflang="${code}" href="${href}"/>`;
    })
    .join("\n");
  const urls = page.languages
    .map((lang) => `  <url>\n    <loc>${pageUrl(page, lang)}</loc>\n    <lastmod>${lastmod}</lastmod>\n${alternates}\n  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- Generado por scripts/build.mjs. No editar a mano. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

const robotsTxt = (baseUrl) => `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}sitemap.xml\n`;

export async function build({ log = console.log } = {}) {
  const started = performance.now();
  const config = await loadConfig();
  const [defaultLang] = config.languages;
  const errors = [];

  // 1. Contenido de cada idioma + comprobación de que todos tienen las mismas claves
  const contents = {};
  for (const lang of config.languages) {
    try {
      contents[lang] = await loadContent(ROOT, lang);
    } catch (err) {
      errors.push(`[${lang}] no se pudo cargar content/${lang}.js: ${err.message}`);
    }
  }
  for (const lang of config.languages) {
    const d = contents[lang];
    if (!d) continue;
    if (d.meta?.lang !== lang) errors.push(`[${lang}] meta.lang es "${d.meta?.lang}" y debería ser "${lang}"`);
    if (lang !== defaultLang && contents[defaultLang]) {
      for (const e of shapeErrors(contents[defaultLang], d)) errors.push(`[${lang}] ${e} (respecto a ${defaultLang}.js)`);
    }
  }
  if (errors.length) throw new BuildError(errors);

  // 2. dist/ limpio con los estáticos de src/ (menos la plantilla)
  await rm(DIST, { recursive: true, force: true });
  const templates = new Set([join(SRC, "index.html"), join(SRC, "404.html")]);
  await cp(SRC, DIST, { recursive: true, filter: (p) => !templates.has(p) && !p.endsWith(".DS_Store") && !p.endsWith("og.json") });

  // 3. Una página por idioma
  const template = await readFile(join(SRC, "index.html"), "utf8");
  const pages = [];
  for (const lang of config.languages) {
    const dir = lang === defaultLang ? "" : `${lang}/`;
    const page = {
      lang,
      languages: config.languages,
      defaultLang,
      baseUrl: config.baseUrl,
      prefix: dir ? "../".repeat(dir.split("/").filter(Boolean).length) : "",
      googleSiteVerification: config.googleSiteVerification,
      alternateLocales: config.languages.filter((l) => l !== lang).map((l) => contents[l].meta.locale),
    };
    const dom = new JSDOM(template);
    const ctx = createContext(dom.window.document, contents[lang], page);
    for (const e of renderPage(ctx)) errors.push(`[${lang}] ${e}`);

    const out = join(DIST, dir, "index.html");
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, dom.serialize());
    pages.push(`/${dir}`);
    dom.window.close();
  }

  // 4. Página 404 (una para toda la web, en el idioma por defecto + cambio por URL)
  {
    const dom = new JSDOM(await readFile(join(SRC, "404.html"), "utf8"));
    const page = {
      lang: defaultLang,
      languages: config.languages,
      defaultLang,
      baseUrl: config.baseUrl,
      prefix: "",
      alternateLocales: [],
    };
    const ctx = createContext(dom.window.document, contents[defaultLang], page);
    for (const e of renderNotFound(ctx, contents)) errors.push(`[404] ${e}`);
    await writeFile(join(DIST, "404.html"), dom.serialize());
    pages.push("/404.html");
    dom.window.close();
  }

  // 5. Imágenes para compartir: deben existir y corresponder al contenido actual
  for (const lang of config.languages) {
    if (!existsSync(join(SRC, "assets", "og", `og-${lang}.png`))) {
      errors.push(`[${lang}] falta src/assets/og/og-${lang}.png: ejecuta "npm run og"`);
    }
  }
  try {
    const saved = JSON.parse(await readFile(join(SRC, "assets", "og", "og.json"), "utf8")).fingerprint;
    const cards = Object.fromEntries(config.languages.map((l) => [l, cardData(contents[l], config.baseUrl)]));
    if (saved !== fingerprint(cards)) {
      log('⚠ Las imágenes para compartir no reflejan el contenido actual (nombre, rol, tecnologías…). Ejecuta "npm run og" y haz commit de los PNG.');
    }
  } catch {
    log('⚠ No hay src/assets/og/og.json: ejecuta "npm run og".');
  }

  // 6. SEO: sitemap y robots
  const page = { languages: config.languages, defaultLang, baseUrl: config.baseUrl };
  await writeFile(join(DIST, "sitemap.xml"), sitemapXml(page, lastModified()));
  await writeFile(join(DIST, "robots.txt"), robotsTxt(config.baseUrl));

  // 7. Anti-spam: ningún email en texto plano en el HTML publicado
  for (const p of pages) {
    const file = join(DIST, p.endsWith(".html") ? p : join(p, "index.html"));
    const html = await readFile(file, "utf8");
    const emails = new Set(config.languages.map((l) => contents[l].profile.email));
    for (const email of emails) {
      if (html.includes(email)) errors.push(`el email aparece en texto plano en ${p}`);
    }
  }

  if (errors.length) throw new BuildError(errors);
  log(`✓ Build en ${Math.round(performance.now() - started)} ms → ${pages.join(", ")}`);
  return pages;
}

export class BuildError extends Error {
  constructor(errors) {
    super(`El build ha fallado:\n${errors.map((e) => `  ✗ ${e}`).join("\n")}`);
    this.errors = errors;
  }
}

// Ejecución directa: node scripts/build.mjs
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  build().catch((err) => {
    console.error(err instanceof BuildError ? err.message : err);
    process.exit(1);
  });
}
