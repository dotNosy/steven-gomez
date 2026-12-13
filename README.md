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
- [x] Imagen para compartir por idioma (`og:image`, 1200×630) e icono para iPhone (`apple-touch-icon`).
- [x] Página 404 bilingüe.
- [x] Colores en iPhones antiguos (respaldo de `light-dark()` para iOS < 17.5).
- [x] Email protegido frente a bots de spam.
- [ ] (Opcional) Estadísticas de visitas sin cookies (GoatCounter).
- [ ] (Opcional) Formulario de contacto (Formspree).

## Uso

Requiere Node 26 o superior.

```bash
npm install      # una vez
npm run dev      # http://localhost:8000; se reconstruye al guardar (recarga el navegador)
npm run build    # genera dist/
npm run check    # valida el HTML de dist/
npm run og       # regenera las imágenes para compartir y el icono (necesita Chrome o Edge)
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
- **Si cambias nombre, rol, tagline, ubicación o las tecnologías del puesto actual**, ejecuta `npm run og` y haz commit de los PNG: son la imagen que se ve al compartir el enlace. El build avisa si están desfasadas.

**El build falla y explica el motivo** si un idioma no tiene las mismas claves que `es.js`, si falta un texto, si queda una `{variable}` sin sustituir, si falta una imagen para compartir o si tu email aparece en texto plano en el HTML. Así no se publica nunca una página con huecos. Los mensajes del build están en inglés, como el resto del código; por ejemplo: `✗ [en] missing "ui.filterAll" (compared to es.js)`.

## Cómo funciona

```
content/es.js ─┐                      ┌─► dist/index.html        español (raíz)
content/en.js ─┼─► scripts/build.mjs ─┼─► dist/en/index.html     inglés
src/index.html ┘   (render.mjs sobre  ├─► dist/sitemap.xml, robots.txt
                    un DOM de jsdom)   ├─► dist/404.html            bilingüe
                                       └─► dist/css, js, assets
```

1. `scripts/build.mjs` carga la plantilla `src/index.html` en **jsdom**, un DOM que funciona en Node.
2. Para cada idioma, `scripts/render.mjs` rellena la plantilla: textos, experiencia, fechas y duraciones, títulos, `<head>` (título, descripción, Open Graph, canonical, `hreflang`, JSON-LD) y el selector de idioma.
3. Quita las plantillas y los atributos de marcado y guarda el HTML final en `dist/`.

En el navegador, `src/js/main.js` solo añade comportamiento: tema claro/oscuro, menú móvil, enlace activo, animaciones, filtro de proyectos y el enlace de email.

Otros detalles:
- **Email anti-spam:** el HTML no contiene tu email. El build lo guarda invertido y en base64 en `data-mail`, y `main.js` monta el enlace `mailto:` al cargar. Los bots que recolectan emails leen el HTML sin ejecutar JavaScript, así que no lo encuentran. Sin JavaScript, el botón de email no se muestra. Tu email sigue estando dentro del CV en PDF.
- **Página 404:** GitHub Pages solo admite una para toda la web. Se genera en español con los textos de todos los idiomas, y un script mínimo la cambia según la URL (`/en/…` → inglés).
- **Imágenes para compartir:** `scripts/og.mjs` genera una tarjeta de 1200×630 por idioma con los datos de `content/`, haciendo una captura con Chrome o Edge. Se guardan en `src/assets/og/`.
- **Colores en navegadores antiguos:** cada color se define una vez como pareja claro/oscuro. `light-dark()` y el respaldo para Safari/iOS < 17.5 usan esas mismas variables.

### Publicación automática (`.github/workflows/deploy.yml`)

| Cuándo | Qué hace |
|---|---|
| `push` a `main` | build → validación HTML → Lighthouse → publica |
| Pull request | build → validación → Lighthouse (sin publicar) |
| Día 1 de cada mes | reconstruye y publica, para que las duraciones ("2 años y 7 meses") y el año estén al día |
| Manual | *Actions → Build and deploy → Run workflow* |

Lighthouse bloquea la publicación si SEO, Accesibilidad o Prácticas recomendadas bajan de 95. Rendimiento solo avisa. Los informes se guardan como artefacto `lighthouse` en cada ejecución.

## Idiomas

- `/` es español (idioma por defecto) y `/en/` es inglés. El selector ES / EN son enlaces normales entre páginas.
- Los enlaces antiguos con `?lang=en` redirigen a `/en/`.

### Añadir un idioma (ej. francés)

1. Copia `content/en.js` a `content/fr.js` y traduce los valores. Cambia `meta.lang` a `"fr"` y `meta.locale` a `"fr-FR"`.
2. Añade `"fr"` a `languages` en `site.config.js`.
3. Ejecuta `npm run og` para generar su imagen para compartir.

La página `/fr/`, los `hreflang`, el sitemap, el selector de idioma y los textos de la 404 se generan solos.

## Estructura

```
content/es.js, en.js     Textos y datos por idioma (lo que se edita)
site.config.js           URL pública, idiomas, Google Search Console
src/index.html           Plantilla (estructura + <template>, sin textos)
src/404.html             Plantilla de la página de error
src/css/                 reset.css y styles.css (tokens, layout mobile-first)
src/js/main.js           Comportamiento en el navegador
src/assets/cv/           CV en PDF
src/assets/og/           Imágenes para compartir (generadas con npm run og)
src/apple-touch-icon.png Icono para iPhone (generado con npm run og)
scripts/build.mjs        Genera dist/ (páginas, sitemap, robots) y valida el contenido
scripts/render.mjs       Rellena la plantilla (textContent, sin innerHTML)
scripts/i18n.mjs         Carga de idiomas, comparación de claves, {variables}
scripts/og.mjs           Genera las imágenes para compartir y el icono
scripts/dev.mjs          Servidor local con reconstrucción automática (y 404 como en GitHub Pages)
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
