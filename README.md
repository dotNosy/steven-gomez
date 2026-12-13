# Portfolio — Steven Gómez Vinasco

Web personal en español e inglés: https://dotnosy.github.io/steven-gomez/ · [/en/](https://dotnosy.github.io/steven-gomez/en/)

- **HTML estático generado por idioma.** Todo el texto llega escrito en el HTML: carga al instante, se ve sin JavaScript y Google y las redes sociales lo leen sin ejecutar nada.
- **Cero dependencias en el navegador:** HTML, CSS y JavaScript vanilla. Node solo se usa para generar la web.
- **Mobile-first y accesible.** Lighthouse en móvil: 100 en Rendimiento, Accesibilidad, Prácticas recomendadas y SEO.
- **Publicación automática** con GitHub Actions en cada `push`.

## Pendientes (TODO)

**Contenido**
- [ ] Añadir las URLs de GitHub y LinkedIn en `profile.links` de `content/es.js` y `content/en.js`. Mientras estén vacías, los iconos no aparecen.
- [ ] Sustituir los 3 proyectos de ejemplo (`example: true`) por proyectos reales, con `demo` y `repo`, en los dos idiomas.
- [ ] Revisar la traducción al inglés de `content/en.js`.
- [ ] (Opcional) Subir un CV en inglés a `src/assets/cv/` y apuntar a él en `profile.cv` de `en.js`. Ahora la versión inglesa descarga el CV en español.
- [ ] Quitar la página 2 en blanco del CV (`src/assets/cv/cv_steven_gomez.pdf`).
- [ ] (Opcional) Añadir una foto en lugar del avatar con las iniciales.

**Publicación y SEO**
- [x] Publicar la web en GitHub Pages.
- [x] HTML estático por idioma, sitemap y `lastmod` automáticos.
- [x] Pegar el código de Google Search Console en `googleSiteVerification` de `site.config.js`.
- [x] Verificar la propiedad en Search Console.
- [x] Enviar `sitemap.xml` en Search Console.
- [x] Pedir la indexación de `/` y `/en/` (Search Console → Inspección de URLs → *Solicitar indexación*).
- [ ] Completar los pasos 4-6 de [Verificar el SEO con Google](#verificar-el-seo-con-google): resultados enriquecidos, PageSpeed y revisión de *Páginas* e *Internacionalización* pasados unos días.
- [ ] Enlazar la web desde LinkedIn (*Destacado* o *Sitio web*) y desde el perfil de GitHub.
- [ ] (Opcional) Añadir una imagen para compartir (`og:image`, 1200×630) y un `apple-touch-icon` (PNG de 180×180).

## Uso

Requiere Node 26 o superior.

```bash
npm install      # una vez
npm run dev      # http://localhost:8000; se reconstruye al guardar (recarga el navegador)
npm run build    # genera dist/
npm run check    # valida el HTML de dist/
npm run lighthouse   # Lighthouse en móvil sobre dist/ (necesita Chrome; con Edge: CHROME_PATH=…)
```

Para probarla en el móvil, conéctalo a la misma wifi y abre `http://<IP-del-Mac>:8000`. La IP se obtiene con `ipconfig getifaddr en0`.

Para publicar, haz `git push` a `main`. GitHub Actions construye, valida y publica la web en 1-2 minutos.

## Editar el contenido

| Qué | Dónde |
|---|---|
| **Todos los textos**: experiencia, formación, tecnologías, proyectos, menú, botones, accesibilidad, título y descripción para buscadores y redes | `content/es.js` y `content/en.js` |
| Enlaces a GitHub / LinkedIn | `profile.links` (si se dejan vacíos, no aparecen) |
| CV descargable | `profile.cv` (por idioma; el PDF va en `src/assets/cv/`) |
| URL pública, idiomas, código de Google Search Console | `site.config.js` |
| Estructura de la página | `src/index.html` (plantilla, sin textos) |
| Colores, tipografía, espaciado | Variables al inicio de `src/css/styles.css` |

- `**texto**` se muestra en negrita (en `about.paragraphs`).
- Variables disponibles en los textos: `{name}`, `{initials}`, `{year}` (año actual) y `{years}` (años de experiencia, calculados sumando los meses trabajados).
- Los proyectos llevan `example: true` (etiqueta "Ejemplo") hasta que los sustituyas por los tuyos.

**El build falla y explica el motivo** si un idioma no tiene las mismas claves que `es.js`, si falta un texto o si queda una `{variable}` sin sustituir. Así no se publica nunca una página con huecos.

## Cómo funciona

```
content/es.js ─┐                      ┌─► dist/index.html        español (raíz)
content/en.js ─┼─► scripts/build.mjs ─┼─► dist/en/index.html     inglés
src/index.html ┘   (render.mjs sobre  ├─► dist/sitemap.xml, robots.txt
                    un DOM de jsdom)   └─► dist/css, js, assets
```

1. `scripts/build.mjs` carga la plantilla `src/index.html` en **jsdom**, un DOM que funciona en Node.
2. Para cada idioma, `scripts/render.mjs` rellena la plantilla: textos, experiencia, fechas y duraciones, títulos, `<head>` (título, descripción, Open Graph, canonical, `hreflang`, JSON-LD) y el selector de idioma.
3. Quita las plantillas y los atributos de marcado y guarda el HTML final en `dist/`.

En el navegador, `src/js/main.js` solo añade comportamiento: tema claro/oscuro, menú móvil, enlace activo, animaciones y filtro de proyectos.

### Publicación automática (`.github/workflows/deploy.yml`)

| Cuándo | Qué hace |
|---|---|
| `push` a `main` | build → validación HTML → Lighthouse → publica |
| Pull request | build → validación → Lighthouse (sin publicar) |
| Día 1 de cada mes | reconstruye y publica, para que las duraciones ("2 años y 7 meses") y el año estén al día |
| Manual | *Actions → Build y despliegue → Run workflow* |

Lighthouse bloquea la publicación si SEO, Accesibilidad o Prácticas recomendadas bajan de 95. Rendimiento solo avisa. Los informes se guardan como artefacto `lighthouse` en cada ejecución.

## Idiomas

- `/` es español (idioma por defecto) y `/en/` es inglés. El selector ES / EN son enlaces normales entre páginas.
- Los enlaces antiguos con `?lang=en` redirigen a `/en/`.

### Añadir un idioma (ej. francés)

1. Copia `content/en.js` a `content/fr.js` y traduce los valores. Cambia `meta.lang` a `"fr"` y `meta.locale` a `"fr-FR"`.
2. Añade `"fr"` a `languages` en `site.config.js`.

La página `/fr/`, los `hreflang`, el sitemap y el selector de idioma se generan solos.

## Estructura

```
content/es.js, en.js     Textos y datos por idioma (lo que se edita)
site.config.js           URL pública, idiomas, Google Search Console
src/index.html           Plantilla (estructura + <template>, sin textos)
src/css/                 reset.css y styles.css (tokens, layout mobile-first)
src/js/main.js           Comportamiento en el navegador
src/assets/cv/           CV en PDF
scripts/build.mjs        Genera dist/ (páginas, sitemap, robots) y valida el contenido
scripts/render.mjs       Rellena la plantilla (textContent, sin innerHTML)
scripts/i18n.mjs         Carga de idiomas, comparación de claves, {variables}
scripts/dev.mjs          Servidor local con reconstrucción automática
.github/workflows/       Build, validación, Lighthouse y despliegue
lighthouserc.json        Umbrales de Lighthouse
.htmlvalidate.json       Reglas de validación del HTML
```

## Verificar el SEO con Google

1. **Google Search Console** (search.google.com/search-console) → *Añadir propiedad* → *Prefijo de URL* → `https://dotnosy.github.io/steven-gomez/` → método **Etiqueta HTML**. Copia el valor de `content` en `googleSiteVerification` de `site.config.js`, haz `git push`, espera a que se publique y pulsa **Verificar**.
2. **Sitemaps** → envía `sitemap.xml`.
3. **Inspección de URLs** → `https://dotnosy.github.io/steven-gomez/` y `/en/` → *Probar URL publicada* para comprobar que no hay errores.
4. **Prueba de resultados enriquecidos** (search.google.com/test/rich-results) → valida el JSON-LD `Person`.
5. **PageSpeed Insights** (pagespeed.web.dev) en modo **Móvil**.
6. Pasados unos días: Search Console → *Páginas* e *Internacionalización* (hreflang), sin errores.
