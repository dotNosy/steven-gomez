/**
 * Configuración general del sitio (lo que no depende del idioma).
 * Los textos están en content/<idioma>.js.
 */
export default {
  // URL pública, terminada en "/". Se usa en canonical, hreflang, Open Graph, sitemap y robots.txt.
  baseUrl: "https://dotnosy.github.io/steven-gomez/",

  // El primero es el idioma por defecto: se publica en la raíz (/). El resto en /<código>/.
  // Añadir un idioma: crea content/<código>.js con las mismas claves que es.js y añádelo aquí.
  languages: ["es", "en"],

  // Código de Google Search Console (método "Etiqueta HTML"). Vacío = no se añade la etiqueta.
  googleSiteVerification: "eg-QW6yfo_Z_spcYijhz_XaYAIP8z_tjBdZ7pvJ3bHE",
};
