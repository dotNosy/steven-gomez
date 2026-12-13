// Comportamiento de la página. El contenido ya viene escrito en el HTML (lo genera el build),
// así que aquí solo hay interacción: tema, menú móvil, enlace activo, animaciones y filtro.

const $ = (sel, root = document) => root.querySelector(sel);
const root = document.documentElement;

/** Textos de la interfaz que cambian en tiempo de ejecución (los inserta el build por idioma). */
const ui = JSON.parse($("#ui-strings")?.textContent || "{}");

/* ---------- Tema claro / oscuro ---------- */
const systemDark = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : systemDark.matches);

function syncTheme() {
  const dark = isDark();
  $(".theme-toggle").setAttribute("aria-label", dark ? ui.themeToLight : ui.themeToDark);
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
    syncTheme();
  });
  systemDark.addEventListener("change", syncTheme);
  syncTheme();
}

/* ---------- Menú móvil ---------- */
const desktop = matchMedia("(min-width: 48rem)");
const toggle = $(".menu-toggle");
const nav = $("#menu");
const menuIsOpen = () => toggle.getAttribute("aria-expanded") === "true";

function setMenu(open) {
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? ui.menuClose : ui.menuOpen);
  document.body.classList.toggle("menu-open", open);
  // Fuera de pantalla en móvil: inerte para teclado y lectores de pantalla
  nav.inert = !open && !desktop.matches;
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
  setMenu(false);
}

/* ---------- Enlace activo según la sección visible ---------- */
function setupActiveNav() {
  const links = [...document.querySelectorAll(".site-nav a")];
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const a of links) {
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
function setupReveal() {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
  );
  // Lo que ya está en pantalla al cargar se muestra sin animar (evita parpadeos)
  for (const el of document.querySelectorAll(".reveal")) {
    if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-visible");
    else observer.observe(el);
  }
  root.classList.add("js-reveal");
}

/* ---------- Email (anti-spam) ---------- */
// El build guarda el email invertido y en base64 en data-mail para que no aparezca
// en el HTML; aquí se decodifica y se monta el enlace mailto:.
function setupEmail() {
  for (const a of document.querySelectorAll("[data-mail]")) {
    const bytes = Uint8Array.from(atob(a.dataset.mail), (c) => c.charCodeAt(0));
    const email = [...new TextDecoder().decode(bytes)].reverse().join("");
    a.href = `mailto:${email}`;
    const text = a.querySelector("[data-mail-text]");
    if (text) text.textContent = email;
  }
}

/* ---------- Filtro de proyectos ---------- */
const FILTER_ALL = "*";

function setupProjectFilters() {
  const filters = $("[data-filters]");
  const projects = $("[data-projects]");
  const empty = $("[data-projects-empty]");
  if (!filters || !projects) return;

  filters.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-tag]");
    if (!btn) return;
    const tag = btn.dataset.tag;
    for (const b of filters.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === btn));
    let visible = 0;
    for (const card of projects.children) {
      const show = tag === FILTER_ALL || JSON.parse(card.dataset.tags).includes(tag);
      card.hidden = !show;
      if (show) visible++;
    }
    if (empty) empty.hidden = visible > 0;
  });
}

setupEmail();
setupTheme();
setupMenu();
setupActiveNav();
setupReveal();
setupProjectFilters();
