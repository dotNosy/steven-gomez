import { LANGUAGES, detectLang, loadLang, saveLang } from "./i18n.js";
import * as R from "./render.js";

const $ = (sel, root = document) => root.querySelector(sel);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

/** Estado: datos del idioma activo (los listeners leen de aquí sus textos). */
const state = { lang: null, d: null };
const ui = () => state.d.ui;

/* ---------- Pintado completo (idempotente) ---------- */
function renderAll(lang, d) {
  const ctx = {
    d,
    dateFmt: new Intl.DateTimeFormat(d.meta.locale || lang, { month: "short", year: "numeric" }),
    vars: {
      name: d.profile.name,
      year: new Date().getFullYear(),
      years: R.experienceYears(d.experience),
    },
  };

  R.renderHead(ctx, { lang, urlLangParam: new URLSearchParams(location.search).has("lang") });
  R.fillText(ctx);
  R.renderNav($("[data-nav]"), ctx);
  R.renderLangSwitcher($("[data-langs]"), LANGUAGES, lang);
  R.renderSectionTitles(ctx);
  R.renderProfileLinks(ctx);
  R.renderAbout(ctx);
  R.renderEducation($("[data-education]"), ctx);
  R.renderExperience($("[data-experience]"), ctx);
  R.renderSkills($("[data-skills]"), ctx);
  R.renderProjects($("[data-projects]"), ctx);
  R.renderFilters($("[data-filters]"), ctx);
  $("[data-projects-empty]").hidden = true;

  syncThemeLabel();
  syncMenu();
}

/* ---------- Idioma ---------- */
async function setLanguage(lang, { initial = false } = {}) {
  const d = await loadLang(lang);
  if (!initial) {
    saveLang(lang);
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url); // antes de pintar: el canonical lee la URL
  }
  state.lang = lang;
  state.d = d;
  renderAll(lang, d);
  observeReveal({ instant: !initial });
}

function setupLangSwitcher() {
  $("[data-langs]").addEventListener("click", (e) => {
    const a = e.target.closest("a[data-lang]");
    if (!a) return;
    e.preventDefault(); // sin recargar; el href ?lang= sigue sirviendo sin JS y para buscadores
    if (a.dataset.lang !== state.lang) setLanguage(a.dataset.lang);
  });
}

/* ---------- Tema claro / oscuro ---------- */
const root = document.documentElement;
const systemDark = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : systemDark.matches);

function syncThemeLabel() {
  if (!state.d) return;
  const dark = isDark();
  $(".theme-toggle").setAttribute("aria-label", dark ? ui().themeToLight : ui().themeToDark);
  // Barra del navegador móvil acorde al tema elegido
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.content = dark ? "#0f1217" : "#f7f8fa";
  }
}

function setupTheme() {
  $(".theme-toggle").addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    syncThemeLabel();
  });
  systemDark.addEventListener("change", syncThemeLabel);
}

/* ---------- Menú móvil ---------- */
const desktop = matchMedia("(min-width: 48rem)");
const toggle = $(".menu-toggle");
const nav = $("#menu");
const menuIsOpen = () => toggle.getAttribute("aria-expanded") === "true";

function syncMenu() {
  if (!state.d) return;
  const open = menuIsOpen();
  toggle.setAttribute("aria-label", open ? ui().menuClose : ui().menuOpen);
  document.body.classList.toggle("menu-open", open);
  // Fuera de pantalla en móvil: inerte para teclado y lectores de pantalla
  nav.inert = !open && !desktop.matches;
}

function setMenu(open) {
  toggle.setAttribute("aria-expanded", String(open));
  syncMenu();
  if (open) nav.querySelector("a")?.focus();
}

function setupMenu() {
  toggle.addEventListener("click", () => setMenu(!menuIsOpen()));
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menuIsOpen()) {
      setMenu(false);
      toggle.focus();
    }
  });
  desktop.addEventListener("change", () => setMenu(false));
}

/* ---------- Enlace activo según la sección visible ---------- */
function setupActiveNav() {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        // Se consulta en cada evento: el menú se repinta al cambiar de idioma
        for (const a of document.querySelectorAll(".site-nav a")) {
          if (a.hash === `#${entry.target.id}`) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        }
      }
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  for (const section of document.querySelectorAll("main section[id]")) observer.observe(section);
}

/* ---------- Animación de entrada ---------- */
const canAnimate = !reduceMotion.matches && "IntersectionObserver" in window;
const revealObserver = canAnimate
  ? new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    )
  : null;

/** instant: al cambiar de idioma, el contenido nuevo aparece sin volver a animarse. */
function observeReveal({ instant = false } = {}) {
  if (!revealObserver) return;
  root.classList.add("js-reveal");
  for (const el of document.querySelectorAll(".reveal:not(.is-visible)")) {
    if (instant) el.classList.add("is-visible");
    else revealObserver.observe(el);
  }
}

/* ---------- Arranque ---------- */
async function init() {
  setupTheme();
  setupMenu();
  setupLangSwitcher();
  R.bindProjectFilters($("[data-filters]"), $("[data-projects]"), $("[data-projects-empty]"));

  await setLanguage(detectLang(), { initial: true });
  setupActiveNav();

  // El contenido se pinta tras cargar: si la URL trae #ancla, se reajusta el scroll
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

init();
