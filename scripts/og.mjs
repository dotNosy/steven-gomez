// Genera las imágenes para compartir (Open Graph, 1200×630) de cada idioma y el icono de iPhone.
//   src/assets/og/og-<lang>.png     tarjeta para LinkedIn, WhatsApp, X…
//   src/apple-touch-icon.png        icono 180×180 para "Añadir a pantalla de inicio"
//   src/assets/og/og.json           huella del contenido usado (el build avisa si cambia)
//
// Uso: npm run og     (necesita Chrome o Edge; ruta personalizada con CHROME_PATH=…)
// Vuelve a ejecutarlo si cambias nombre, rol, tagline, ubicación o tecnologías del puesto actual.

import { writeFile, mkdir, rm, mkdtemp } from "node:fs/promises";
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadContent } from "./i18n.mjs";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT = join(ROOT, "src", "assets", "og");

const BROWSERS = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
];

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** Datos que aparecen en la tarjeta (si cambian, hay que regenerar). */
export function cardData(d, baseUrl) {
  const current = d.experience.find((j) => !j.end) ?? d.experience[0];
  return {
    initials: d.profile.initials,
    name: d.profile.name,
    role: d.profile.role,
    tagline: d.profile.tagline,
    location: d.profile.location,
    tags: (current?.stack ?? []).slice(0, 6),
    url: baseUrl.replace(/^https?:\/\//, "").replace(/\/$/, ""),
  };
}

/** Huella corta de los datos de todas las tarjetas, para detectar si están desfasadas. */
export function fingerprint(cards) {
  const json = JSON.stringify(cards);
  let h = 0;
  for (let i = 0; i < json.length; i++) h = (Math.imul(31, h) + json.charCodeAt(i)) | 0;
  return (h >>> 0).toString(16);
}

const BASE_CSS = `
  *{box-sizing:border-box;margin:0}
  html,body{width:100%;height:100%}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color:#e7eaf0;
    background:radial-gradient(900px 520px at 88% -10%,#16304f,transparent 70%),#0f1217;overflow:hidden}
  .mono{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace}
  .avatar{display:grid;place-items:center;border-radius:50%;color:#fff;font-weight:700;
    background:linear-gradient(135deg,#5eb0ff,#8a6cff);box-shadow:0 10px 40px rgb(0 0 0/.45)}`;

function cardHtml(c) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
  .card{position:relative;width:1200px;height:630px;padding:72px 80px;display:flex;flex-direction:column}
  .avatar{width:120px;height:120px;font-size:44px;margin-bottom:40px}
  h1{font-size:76px;line-height:1.05;letter-spacing:-.02em;font-weight:750}
  .role{margin-top:20px;font-size:36px;color:#a2acbb;font-weight:500}
  .role b{color:#5eb0ff;font-weight:600}
  .loc{margin-top:14px;font-size:26px;color:#a2acbb}
  .tags{margin-top:auto;display:flex;gap:12px;flex-wrap:wrap}
  .tag{padding:8px 18px;border-radius:999px;background:#16273b;color:#cfe5ff;font-size:24px}
  .url{position:absolute;right:80px;top:84px;font-size:24px;color:#5eb0ff}
  .bar{position:absolute;left:0;right:0;bottom:0;height:10px;background:linear-gradient(90deg,#0b63c5,#5eb0ff,#8a6cff)}
  </style></head><body><div class="card">
    <div class="avatar mono">${escape(c.initials)}</div>
    <span class="url mono">${escape(c.url)}</span>
    <h1>${escape(c.name)}</h1>
    <p class="role"><b>${escape(c.role)}</b> · ${escape(c.tagline)}</p>
    <p class="loc">${escape(c.location)}</p>
    <div class="tags">${c.tags.map((t) => `<span class="tag mono">${escape(t)}</span>`).join("")}</div>
    <div class="bar"></div>
  </div></body></html>`;
}

function iconHtml(initials, size) {
  // Sin esquinas redondeadas: iOS aplica su propia máscara
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
  body{background:linear-gradient(135deg,#0b63c5,#5a4fd9)}
  .wrap{width:${size}px;height:${size}px;display:grid;place-items:center}
  .t{font-size:${Math.round(size * 0.42)}px;font-weight:700;color:#fff}
  </style></head><body><div class="wrap"><span class="t mono">${escape(initials)}</span></div></body></html>`;
}

function screenshot(browser, html, out, width, height, tmp) {
  const file = join(tmp, `page-${Date.now()}-${Math.random().toString(36).slice(2)}.html`);
  return writeFile(file, html).then(() =>
    execFileSync(
      browser,
      [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        `--user-data-dir=${join(tmp, "profile")}`,
        `--window-size=${width},${height}`,
        `--screenshot=${out}`,
        pathToFileURL(file).href,
      ],
      { stdio: "ignore", timeout: 60_000 }
    )
  );
}

async function main() {
  const browser = BROWSERS.find((p) => p && existsSync(p));
  if (!browser) throw new Error("No encuentro Chrome ni Edge. Indica la ruta con CHROME_PATH=…");

  const config = (await import(pathToFileURL(join(ROOT, "site.config.js")).href)).default;
  await mkdir(OUT, { recursive: true });
  const tmp = await mkdtemp(join(tmpdir(), "og-"));
  const cards = {};

  try {
    for (const lang of config.languages) {
      const d = await loadContent(ROOT, lang);
      cards[lang] = cardData(d, config.baseUrl);
      const out = join(OUT, `og-${lang}.png`);
      await screenshot(browser, cardHtml(cards[lang]), out, 1200, 630, tmp);
      console.log(`✓ ${out.replace(ROOT + "/", "")}`);
    }

    // Icono: se renderiza a 540 px (los navegadores headless tienen un ancho mínimo)
    // y se reduce a 180 px con sips (macOS). Si no hay sips, se deja a 540 px: iOS lo escala.
    const [defaultLang] = config.languages;
    const icon = join(ROOT, "src", "apple-touch-icon.png");
    await screenshot(browser, iconHtml(cards[defaultLang].initials, 540), icon, 540, 540, tmp);
    try {
      execFileSync("sips", ["-z", "180", "180", icon], { stdio: "ignore" });
    } catch {
      /* sin sips: icono de 540 px */
    }
    console.log(`✓ ${icon.replace(ROOT + "/", "")}`);

    await writeFile(join(OUT, "og.json"), JSON.stringify({ fingerprint: fingerprint(cards) }, null, 2) + "\n");
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
  });
}
