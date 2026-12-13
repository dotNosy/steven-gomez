// Pinta los datos del idioma activo en el DOM.
// Todo el texto viene de js/data/<lang>.js; aquí no hay literales visibles.
// Se usa textContent / createElement (nunca innerHTML) para evitar XSS.

import { format, get, languageName } from "./i18n.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const SOCIAL_ICONS = {
  github: "M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z",
  linkedin: "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z",
};

/* ---------- Utilidades ---------- */

const $ = (sel, root = document) => root.querySelector(sel);
const cloneTpl = (id) => document.getElementById(id).content.firstElementChild.cloneNode(true);

const parseYm = (ym) => {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1);
};

function monthsBetween(start, end) {
  const s = parseYm(start);
  const e = end ? parseYm(end) : new Date();
  return (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1;
}

/** Años completos de experiencia sumando solo los meses trabajados (respeta huecos). */
export function experienceYears(experience) {
  const months = experience.reduce((t, j) => t + monthsBetween(j.start, j.end), 0);
  return Math.floor(months / 12);
}

const plural = (n, [one, many]) => `${n} ${n === 1 ? one : many}`;

function duration(start, end, ui) {
  const months = monthsBetween(start, end);
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts = [];
  if (y) parts.push(plural(y, ui.year));
  if (m) parts.push(plural(m, ui.month));
  return parts.join(` ${ui.and} `);
}

function setDate(el, ym, ctx) {
  if (ym) {
    el.dateTime = ym;
    el.textContent = ctx.dateFmt.format(parseYm(ym));
  } else {
    el.removeAttribute("datetime");
    el.textContent = ctx.d.ui.present;
  }
}

/** "texto **negrita** texto" → nodos de texto y <strong>, sin innerHTML. */
function richText(el, str) {
  el.replaceChildren();
  for (const part of str.split(/(\*\*[^*]+\*\*)/)) {
    if (!part) continue;
    if (part.startsWith("**") && part.endsWith("**")) {
      const strong = document.createElement("strong");
      strong.textContent = part.slice(2, -2);
      el.append(strong);
    } else {
      el.append(part);
    }
  }
}

function fillChips(list, items, label) {
  if (label) list.setAttribute("aria-label", label);
  list.replaceChildren(
    ...items.map((item) => {
      const li = document.createElement("li");
      li.className = "chip";
      li.textContent = item;
      return li;
    })
  );
}

function link(href, text) {
  const a = document.createElement("a");
  a.href = href;
  a.textContent = text;
  if (/^https?:/.test(href)) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
}

/* ---------- Textos simples marcados en el HTML ---------- */

/** Rellena [data-text] y [data-aria-label] con la ruta indicada ("profile.greeting"). */
export function fillText(ctx) {
  for (const el of document.querySelectorAll("[data-text]")) {
    el.textContent = format(get(ctx.d, el.dataset.text), ctx.vars);
  }
  for (const el of document.querySelectorAll("[data-aria-label]")) {
    el.setAttribute("aria-label", format(get(ctx.d, el.dataset.ariaLabel), ctx.vars));
  }
}

/* ---------- <head>: idioma, título, descripción, canonical, JSON-LD ---------- */

export function renderHead(ctx, { lang, urlLangParam }) {
  const { meta, profile, experience, education, skills } = ctx.d;
  document.documentElement.lang = meta.lang || lang;
  document.title = meta.title;
  $('meta[name="description"]')?.setAttribute("content", meta.description);

  // Canonical: cada versión de idioma se apunta a sí misma (requisito de hreflang)
  const canonical = $('link[rel="canonical"]');
  if (canonical) {
    const base = canonical.dataset.base || canonical.href;
    canonical.dataset.base = base;
    const url = new URL(base);
    if (urlLangParam) url.searchParams.set("lang", lang);
    canonical.href = url.href;
  }

  const sameAs = Object.values(profile.links || {}).filter(Boolean);
  const current = experience.find((j) => !j.end);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    description: meta.description,
    email: `mailto:${profile.email}`,
    url: canonical?.dataset.base,
    address: { "@type": "PostalAddress", addressLocality: profile.location.split(",")[0].trim() },
    knowsAbout: [...new Set(skills.flatMap((s) => s.items))],
    ...(sameAs.length && { sameAs }),
    ...(current && { worksFor: { "@type": "Organization", name: current.company } }),
    alumniOf: [...new Set(education.map((e) => e.center.split(" · ")[0]))].map((name) => ({
      "@type": "EducationalOrganization",
      name,
    })),
  };
  let script = $("#ld-person");
  if (!script) {
    script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "ld-person";
    document.head.append(script);
  }
  script.textContent = JSON.stringify(ld);
}

/* ---------- Header ---------- */

export function renderNav(root, ctx) {
  const items = Object.entries(ctx.d.sections).flatMap(([key, s]) => {
    const section = $(`[data-section="${key}"]`);
    if (!section) return [];
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = `#${section.id}`;
    a.textContent = s.nav;
    li.append(a);
    return [li];
  });
  root.replaceChildren(...items);
}

export function renderLangSwitcher(root, languages, current) {
  root.replaceChildren(
    ...languages.map((code) => {
      const a = document.createElement("a");
      a.href = `?lang=${code}`;
      a.hreflang = code;
      a.lang = code;
      a.dataset.lang = code;
      a.textContent = code.toUpperCase();
      a.title = languageName(code);
      a.setAttribute("aria-label", languageName(code));
      if (code === current) a.setAttribute("aria-current", "true");
      return a;
    })
  );
}

/* ---------- Secciones ---------- */

export function renderSectionTitles(ctx) {
  Object.entries(ctx.d.sections).forEach(([key, s], i) => {
    const section = $(`[data-section="${key}"]`);
    const h2 = section?.querySelector("[data-section-title]");
    if (!h2) return;
    const num = document.createElement("span");
    num.setAttribute("aria-hidden", "true");
    num.textContent = `${String(i + 1).padStart(2, "0")}.`;
    h2.id = `${section.id}-title`;
    h2.replaceChildren(num, ` ${s.title}`);
    section.setAttribute("aria-labelledby", h2.id);
  });
}

export function renderAbout(ctx) {
  const text = $("[data-about-text]");
  text.replaceChildren(
    ...ctx.d.about.paragraphs.map((p) => {
      const el = document.createElement("p");
      richText(el, format(p, ctx.vars));
      return el;
    })
  );

  const facts = $("[data-facts]");
  facts.replaceChildren(
    ...ctx.d.about.facts.map(({ label, value }) => {
      const div = document.createElement("div");
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = format(label, ctx.vars);
      dd.textContent = format(value, ctx.vars);
      div.append(dt, dd);
      return div;
    })
  );
}

export function renderEducation(root, ctx) {
  root.replaceChildren(
    ...ctx.d.education.map((ed) => {
      const el = cloneTpl("tpl-education");
      $(".edu-title", el).textContent = ed.title;
      $(".edu-center", el).textContent = ed.center;
      setDate($(".date-start", el), ed.start, ctx);
      setDate($(".date-end", el), ed.end, ctx);
      return el;
    })
  );
}

export function renderExperience(root, ctx) {
  const { ui } = ctx.d;
  root.replaceChildren(
    ...ctx.d.experience.map((job) => {
      const el = cloneTpl("tpl-experience");
      $(".job-role", el).textContent = job.role;
      $(".job-company", el).textContent = job.company;
      $(".job-location", el).textContent = job.location;
      setDate($(".date-start", el), job.start, ctx);
      setDate($(".date-end", el), job.end, ctx);
      $(".job-duration", el).textContent = `(${duration(job.start, job.end, ui)})`;
      el.classList.toggle("is-current", !job.end);

      $(".job-highlights", el).replaceChildren(
        ...job.highlights.map((h) => {
          const li = document.createElement("li");
          li.textContent = h;
          return li;
        })
      );
      fillChips($(".chips", el), job.stack, ui.techList);
      return el;
    })
  );
}

export function renderSkills(root, ctx) {
  root.replaceChildren(
    ...ctx.d.skills.map((group) => {
      const el = cloneTpl("tpl-skill-group");
      $("h3", el).textContent = group.category;
      fillChips($(".chips", el), group.items);
      return el;
    })
  );
}

export function renderProjects(root, ctx) {
  const { ui } = ctx.d;
  root.replaceChildren(
    ...ctx.d.projects.map((p, i) => {
      const el = cloneTpl("tpl-project");
      el.dataset.tags = JSON.stringify(p.tags);
      $(".title-text", el).textContent = p.title;
      const badge = $(".badge", el);
      if (p.example) badge.textContent = ui.exampleBadge;
      else badge.remove();
      $(".project-desc", el).textContent = p.description;
      $(".project-cover span", el).textContent = p.title.charAt(0);
      $(".project-cover", el).style.setProperty("--hue", (210 + i * 47) % 360);
      fillChips($(".chips", el), p.tags, ui.techList);

      const links = $(".project-links", el);
      if (p.demo) links.append(Object.assign(link(p.demo, ui.demo), { className: "text-link" }));
      if (p.repo) links.append(Object.assign(link(p.repo, ui.code), { className: "text-link" }));
      if (!links.children.length) links.remove();
      return el;
    })
  );
}

/* ---------- Filtro de proyectos ---------- */

const ALL = "*";

export function renderFilters(root, ctx) {
  const tags = [ALL, ...new Set(ctx.d.projects.flatMap((p) => p.tags))];
  root.replaceChildren(
    ...tags.map((tag) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "filter";
      b.dataset.tag = tag;
      b.textContent = tag === ALL ? ctx.d.ui.filterAll : tag;
      b.setAttribute("aria-pressed", String(tag === ALL));
      return b;
    })
  );
}

/** Se registra una sola vez; funciona con cualquier idioma porque filtra por data-tag. */
export function bindProjectFilters(filtersRoot, projectsRoot, emptyMsg) {
  filtersRoot.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-tag]");
    if (!btn) return;
    const tag = btn.dataset.tag;
    for (const b of filtersRoot.querySelectorAll("button")) {
      b.setAttribute("aria-pressed", String(b === btn));
    }
    let visible = 0;
    for (const card of projectsRoot.children) {
      const show = tag === ALL || JSON.parse(card.dataset.tags).includes(tag);
      card.hidden = !show;
      if (show) visible++;
    }
    emptyMsg.hidden = visible > 0;
  });
}

/* ---------- Enlaces del perfil: CV, email, redes ---------- */

export function renderProfileLinks(ctx) {
  const { profile, ui } = ctx.d;

  // CV: si no hay archivo configurado, se oculta el botón (sin enlaces rotos).
  for (const a of document.querySelectorAll("[data-cv]")) {
    a.hidden = !profile.cv?.file;
    if (!profile.cv?.file) continue;
    a.href = profile.cv.file;
    a.setAttribute("download", profile.cv.downloadName || "");
  }

  for (const a of document.querySelectorAll("[data-email]")) {
    a.href = `mailto:${profile.email}`;
  }

  const social = $("[data-social]");
  if (!social) return;
  const items = Object.entries(profile.links || {})
    .filter(([, url]) => url)
    .map(([key, url]) => {
      const li = document.createElement("li");
      const a = link(url, "");
      const name = ui.social?.[key] || key;
      a.className = "icon-btn";
      a.setAttribute("aria-label", name);
      if (SOCIAL_ICONS[key]) {
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", "22");
        svg.setAttribute("height", "22");
        svg.setAttribute("aria-hidden", "true");
        svg.classList.add("filled");
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", SOCIAL_ICONS[key]);
        svg.append(path);
        a.append(svg);
      } else {
        a.textContent = name;
      }
      li.append(a);
      return li;
    });
  social.replaceChildren(...items);
  social.hidden = !items.length;
}
