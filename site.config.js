/**
 * Site-wide settings (everything that does not depend on the language).
 * Texts live in content/<lang>.js.
 */
export default {
  // Public URL, ending in "/". Used for canonical, hreflang, Open Graph, sitemap and robots.txt.
  baseUrl: "https://dotnosy.github.io/steven-gomez/",

  // The first one is the default language, published at the root (/). The rest at /<code>/.
  // To add a language: create content/<code>.js with the same keys as es.js and add it here.
  languages: ["es", "en"],

  // Google Search Console code ("HTML tag" method). Empty = the tag is not added.
  googleSiteVerification: "eg-QW6yfo_Z_spcYijhz_XaYAIP8z_tjBdZ7pvJ3bHE",
};
