// Generates the share images (Open Graph, 1200×630) for each language and the iPhone icon.
//   src/assets/og/og-<lang>.png     card for LinkedIn, WhatsApp, X…
//   src/apple-touch-icon.png        180×180 icon for "Add to Home Screen"
//   src/assets/og/og.json           fingerprint of the content used (the build warns if it changes)
//
// Usage: npm run og     (needs Chrome or Edge; custom path with CHROME_PATH=…)
// Run it again after changing name, role, tagline, location or the current job's technologies.

import { readFile, writeFile, mkdir, rm, mkdtemp } from "node:fs/promises";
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

/** Data shown on the card (if it changes, the images must be regenerated). */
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

/** Short fingerprint of all cards' data, to detect stale images. */
export function fingerprint(cards) {
  const json = JSON.stringify(cards);
  let h = 0;
  for (let i = 0; i < json.length; i++) h = (Math.imul(31, h) + json.charCodeAt(i)) | 0;
  return (h >>> 0).toString(16);
}

// Same fonts as the site, inlined as data URLs (a file:// page cannot load them by path)
const fontFace = async (family, file) => {
  const data = (await readFile(join(ROOT, "src", "assets", "fonts", file))).toString("base64");
  return `@font-face{font-family:"${family}";src:url(data:font/woff2;base64,${data}) format("woff2");font-weight:100 800}`;
};
const FONTS_CSS = (await Promise.all([fontFace("Space Grotesk", "space-grotesk.woff2"), fontFace("JetBrains Mono", "jetbrains-mono.woff2")])).join("");

// Colours of the dark "coffee & amber" theme (see the design tokens in src/css/styles.css)
const BASE_CSS = `${FONTS_CSS}
  *{box-sizing:border-box;margin:0}
  html,body{width:100%;height:100%}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color:#eee6d8;
    background:
      radial-gradient(900px 520px at 92% -10%,#3a2410,transparent 70%),
      radial-gradient(700px 420px at -8% 110%,rgb(45 212 191/.12),transparent 70%),
      #15110e;overflow:hidden}
  .mono{font-family:"JetBrains Mono",ui-monospace,"SF Mono",Menlo,Consolas,monospace}
  .display{font-family:"Space Grotesk",system-ui,sans-serif}
  .avatar{display:grid;place-items:center;border-radius:50%;color:#1a0f05;font-weight:700;
    background:linear-gradient(135deg,#fb923c,#2dd4bf);box-shadow:0 10px 40px rgb(0 0 0/.5)}`;

function cardHtml(c) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
  .card{position:relative;width:1200px;height:630px;padding:72px 80px;display:flex;flex-direction:column}
  .dots{position:absolute;inset:0;background-image:radial-gradient(rgb(171 159 143/.28) 1.5px,transparent 2px);
    background-size:28px 28px;-webkit-mask-image:radial-gradient(ellipse 70% 70% at 65% 40%,#000 15%,transparent 75%)}
  .card>*:not(.dots){position:relative}
  .avatar{width:120px;height:120px;font-size:44px;margin-bottom:40px}
  h1{font-size:80px;line-height:1.05;letter-spacing:-.035em;font-weight:700}
  .role{margin-top:20px;font-size:36px;color:#ab9f8f;font-weight:500}
  .role b{color:#fb923c;font-weight:600}
  .loc{margin-top:14px;font-size:26px;color:#ab9f8f}
  .tags{margin-top:auto;display:flex;gap:12px;flex-wrap:wrap}
  .tag{padding:8px 18px;border-radius:999px;background:#33200f;color:#f6e3d3;font-size:24px}
  .url{position:absolute;right:80px;top:84px;font-size:24px;color:#fb923c}
  .card>.url{position:absolute}
  .bar{position:absolute;left:0;right:0;bottom:0;height:10px;background:linear-gradient(90deg,#b93d0a,#fb923c,#2dd4bf)}
  .card>.bar{position:absolute}
  </style></head><body><div class="card">
    <div class="dots"></div>
    <div class="avatar mono">${escape(c.initials)}</div>
    <span class="url mono">${escape(c.url)}</span>
    <h1 class="display">${escape(c.name)}</h1>
    <p class="role"><b>${escape(c.role)}</b> · ${escape(c.tagline)}</p>
    <p class="loc">${escape(c.location)}</p>
    <div class="tags">${c.tags.map((t) => `<span class="tag mono">${escape(t)}</span>`).join("")}</div>
    <div class="bar"></div>
  </div></body></html>`;
}

function iconHtml(initials, size) {
  // No rounded corners: iOS applies its own mask
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
  body{background:linear-gradient(135deg,#b93d0a,#0f766e)}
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
  if (!browser) throw new Error("Chrome or Edge not found. Set the path with CHROME_PATH=…");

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

    // Icon: rendered at 540 px (headless browsers enforce a minimum width) and scaled
    // down to 180 px with sips (macOS). Without sips it stays at 540 px: iOS scales it.
    const [defaultLang] = config.languages;
    const icon = join(ROOT, "src", "apple-touch-icon.png");
    await screenshot(browser, iconHtml(cards[defaultLang].initials, 540), icon, 540, 540, tmp);
    try {
      execFileSync("sips", ["-z", "180", "180", icon], { stdio: "ignore" });
    } catch {
      /* no sips: keep the 540 px icon */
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
