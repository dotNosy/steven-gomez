// Servidor de desarrollo: construye, sirve dist/ y vuelve a construir al guardar cambios.
// Uso: npm run dev   (puerto: PORT=3000 npm run dev)

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { watch } from "node:fs";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { build, BuildError } from "./build.mjs";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const DIST = join(ROOT, "dist");
const PORT = Number(process.env.PORT) || 8000;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".pdf": "application/pdf",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
};

async function rebuild() {
  try {
    await build();
  } catch (err) {
    console.error(err instanceof BuildError ? err.message : err);
  }
}

await rebuild();

// Reconstruye al cambiar contenido, plantilla, estilos o scripts (con un pequeño retardo)
let timer;
for (const target of ["content", "src", "scripts", "site.config.js"]) {
  watch(join(ROOT, target), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(rebuild, 120);
  });
}

// Ruta base de la web publicada (p. ej. /steven-gomez/): la 404 usa rutas absolutas con ella
const config = (await import(new URL("../site.config.js", import.meta.url).href)).default;
const BASE = new URL(config.baseUrl).pathname;

createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (BASE !== "/" && path.startsWith(BASE)) path = "/" + path.slice(BASE.length);
  let file = normalize(join(DIST, path));
  if (!file.startsWith(DIST + sep) && file !== DIST) {
    res.writeHead(403).end();
    return;
  }
  try {
    if ((await stat(file)).isDirectory()) {
      // Igual que GitHub Pages: /en → /en/ (si no, las rutas relativas no cuadran)
      if (!path.endsWith("/")) {
        res.writeHead(301, { Location: `${path}/` }).end();
        return;
      }
      file = join(file, "index.html");
    }
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(await readFile(file));
  } catch {
    // Igual que GitHub Pages: dist/404.html con código 404
    const body = await readFile(join(DIST, "404.html")).catch(() => "404");
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" }).end(body);
  }
}).listen(PORT, () => {
  console.log(`→ http://localhost:${PORT}  (Ctrl+C para parar; los cambios se reconstruyen solos, recarga el navegador)`);
});
