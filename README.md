# Portfolio — Steven Gómez Vinasco

Web personal hecha con HTML, CSS y JavaScript vanilla. No usa dependencias ni necesita un paso de build. Está disponible en español e inglés.

## Pendientes (TODO)

**Contenido**
- [ ] Añadir las URLs de GitHub y LinkedIn en `profile.links` de `js/data/es.js` y `js/data/en.js`. Mientras estén vacías, los iconos no aparecen.
- [ ] Sustituir los 3 proyectos de ejemplo (`example: true`) por proyectos reales, con `demo` y `repo`, en los dos idiomas.
- [ ] Revisar la traducción al inglés de `js/data/en.js`.
- [ ] (Opcional) Subir un CV en inglés a `assets/cv/` y apuntar a él en `profile.cv` de `en.js`. Ahora la versión inglesa descarga el CV en español.
- [ ] Quitar la página 2 en blanco del CV (`assets/cv/cv_steven_gomez.pdf`).
- [ ] (Opcional) Añadir una foto en lugar del avatar con las iniciales.

**Publicación y SEO**
- [ ] Publicar la web (GitHub Pages o Netlify, ver [Publicar](#publicar)).
- [ ] Sustituir `TU-DOMINIO` por la URL real en `index.html`, `robots.txt` y `sitemap.xml`.
- [ ] Pegar el código de Google Search Console en `<meta name="google-site-verification">` y verificar la propiedad.
- [ ] Seguir la checklist de [Verificar el SEO con Google](#verificar-el-seo-con-google-tras-publicar).
- [ ] (Opcional) Añadir una imagen para compartir (`og:image`, 1200×630) y un `apple-touch-icon` (PNG de 180×180).
- [ ] Actualizar `lastmod` en `sitemap.xml` cuando cambie el contenido.

## Ver en local

Los módulos ES necesitan un servidor; abriendo el archivo con `file://` no funcionan.

```bash
cd portfolio
python3 -m http.server 8000
# http://localhost:8000          → idioma detectado (guardado o del navegador)
# http://localhost:8000/?lang=en → inglés
```

Para probarla en el móvil, conéctalo a la misma wifi y abre `http://<IP-del-Mac>:8000`. La IP se obtiene con `ipconfig getifaddr en0`.

## Editar el contenido

**Todos los textos** están en `js/data/<idioma>.js` (`es.js`, `en.js`). El HTML solo tiene estructura.

| Qué | Dónde |
|---|---|
| Textos, experiencia, formación, tecnologías, proyectos, menú, botones, accesibilidad | `js/data/es.js` y `js/data/en.js` |
| Enlaces a GitHub / LinkedIn | `profile.links` (si se dejan vacíos, no aparecen) |
| CV descargable | `profile.cv` (por idioma; el PDF va en `assets/cv/`) |
| Título, descripción y Open Graph para buscadores y redes sociales | `<head>` de `index.html` (ver nota) |
| Colores, tipografía, espaciado | Variables al inicio de `css/styles.css` |

- `**texto**` se muestra en negrita (en `about.paragraphs`).
- Variables disponibles en los textos: `{name}`, `{year}` (año actual) y `{years}` (años de experiencia, calculados sumando los meses trabajados).
- Los proyectos llevan `example: true` (etiqueta "Ejemplo") hasta que los sustituyas por los tuyos.

> **Nota sobre el `<head>`:** el título, la descripción y Open Graph se quedan en el HTML, en español. WhatsApp, LinkedIn y otras redes no ejecutan JavaScript y sin ellos las vistas previas saldrían vacías. Al cambiar de idioma, el JS actualiza el título, la descripción, el canonical y el JSON-LD de la página.

## Idiomas

El idioma se elige en este orden: `?lang=` en la URL → la última elección del usuario (`localStorage`) → el idioma del navegador → español.

El selector ES / EN de la cabecera cambia el idioma sin recargar la página y actualiza la URL (`?lang=en`).

Si a un idioma le falta una clave, se usa la española y aparece un aviso en la consola.

### Añadir un idioma (ej. francés)

1. Copia `js/data/en.js` a `js/data/fr.js` y traduce los valores. Cambia `meta.lang` y `meta.locale`.
2. Añade `"fr"` a `LANGUAGES` en `js/i18n.js`.
3. Añade `<link rel="alternate" hreflang="fr" href="https://TU-DOMINIO/?lang=fr">` en `index.html`, y la `<url>` y el `xhtml:link` correspondientes en `sitemap.xml`.

## Estructura

```
index.html          Estructura + <template> de cada bloque (sin textos)
css/reset.css       Reset moderno
css/styles.css      Tokens, layout mobile-first, componentes
js/i18n.js          Idiomas, detección, carga con respaldo, {variables}
js/data/es.js       Contenido en español (idioma por defecto)
js/data/en.js       Contenido en inglés
js/render.js        Pinta los datos (textContent, sin innerHTML)
js/main.js          Arranque, cambio de idioma, tema, menú, nav activo, animaciones
assets/cv/          CV en PDF
robots.txt          Permite el rastreo y enlaza el sitemap
sitemap.xml         URLs por idioma con hreflang
```

## Publicar

- **GitHub Pages:** sube la carpeta a un repositorio y activa Pages en *Settings → Pages* (rama `main`, carpeta raíz).
- **Netlify:** arrastra la carpeta a https://app.netlify.com/drop.

Después, **sustituye `TU-DOMINIO`** por la URL real (p. ej. `usuario.github.io/portfolio`) en `index.html`, `robots.txt` y `sitemap.xml`:

```bash
grep -rl "TU-DOMINIO" . | xargs sed -i '' 's#https://TU-DOMINIO/#https://usuario.github.io/portfolio/#g'
```

## Verificar el SEO con Google (tras publicar)

1. **Google Search Console** (search.google.com/search-console) → *Añadir propiedad* → *Prefijo de URL* → método **Etiqueta HTML**. Copia el valor de `content` y pégalo en `<meta name="google-site-verification" content="">` de `index.html`. Publica y pulsa **Verificar**.
2. **Sitemaps** → envía `sitemap.xml`.
3. **Inspección de URLs** → pega `https://TU-DOMINIO/?lang=es` → *Probar URL publicada* → *Ver página probada*. Comprueba que el HTML renderizado contiene la experiencia, las tecnologías y los proyectos. Así sabes que Google ve el contenido que pinta el JavaScript. Repite con `?lang=en`.
4. **Prueba de resultados enriquecidos** (search.google.com/test/rich-results) → valida el JSON-LD `Person` sin errores.
5. **PageSpeed Insights** (pagespeed.web.dev) en modo **Móvil** → objetivo ≥ 95 en Rendimiento, Accesibilidad, Prácticas recomendadas y SEO.
6. Pasados unos días: Search Console → *Páginas* e *Internacionalización* (hreflang), sin errores.

Antes de publicar, puedes lanzar Lighthouse desde Chrome o Edge: DevTools → *Lighthouse* → modo *Mobile* → *Analyze page load*.
