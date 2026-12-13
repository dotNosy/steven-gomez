// Renders a language's content into the src/index.html template.
// Runs at build time (Node + jsdom): the published HTML already contains all the text.
// All text comes from content/<lang>.js; there are no visible literals here.
// Uses textContent / createElement (never innerHTML).

import { format, get, languageName, ogLocale } from "./i18n.mjs";

const SVG_NS = "http://www.w3.org/2000/svg";
const SOCIAL_ICONS = {
  github: "M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z",
  linkedin: "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z",
};

/* ---------- Dates and durations ---------- */

const parseYm = (ym) => {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1);
};

function monthsBetween(start, end, now) {
  const s = parseYm(start);
  const e = end ? parseYm(end) : now;
  return (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1;
}

/** Full years of experience, adding up only the months worked (gaps are skipped). */
export function experienceYears(experience, now = new Date()) {
  const months = experience.reduce((t, j) => t + monthsBetween(j.start, j.end, now), 0);
  return Math.floor(months / 12);
}

const plural = (n, [one, many]) => `${n} ${n === 1 ? one : many}`;

function duration(start, end, ctx) {
  const months = monthsBetween(start, end, ctx.now);
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts = [];
  if (y) parts.push(plural(y, ctx.d.ui.year));
  if (m) parts.push(plural(m, ctx.d.ui.month));
  return parts.join(` ${ctx.d.ui.and} `);
}

/* ---------- Render context ---------- */

/**
 * @param doc     jsdom document holding the template
 * @param d       language content (content/<lang>.js)
 * @param page    { lang, languages, defaultLang, baseUrl, prefix, googleSiteVerification }
 */
export function createContext(doc, d, page) {
  const now = new Date();
  return {
    doc,
    d,
    page,
    now,
    dateFmt: new Intl.DateTimeFormat(d.meta.locale, { month: "short", year: "numeric" }),
    vars: { name: d.profile.name, initials: d.profile.initials, year: now.getFullYear(), years: experienceYears(d.experience, now) },
    $: (sel, root = doc) => root.querySelector(sel),
    el: (tag, props = {}) => Object.assign(doc.createElement(tag), props),
  };
}

const cloneTpl = (ctx, id) => ctx.doc.getElementById(id).content.firstElementChild.cloneNode(true);

function setDate(el, ym, ctx) {
  if (ym) {
    el.dateTime = ym;
    el.textContent = ctx.dateFmt.format(parseYm(ym));
  } else {
    el.removeAttribute("datetime");
    el.textContent = ctx.d.ui.present;
  }
}

/** "text **bold** text" → text nodes and <strong>, without innerHTML. */
function richText(ctx, el, str) {
  el.replaceChildren();
  for (const part of str.split(/(\*\*[^*]+\*\*)/)) {
    if (!part) continue;
    if (part.startsWith("**") && part.endsWith("**")) el.append(ctx.el("strong", { textContent: part.slice(2, -2) }));
    else el.append(part);
  }
}

function fillChips(ctx, list, items, label) {
  if (label) list.setAttribute("aria-label", label);
  list.replaceChildren(...items.map((item) => ctx.el("li", { className: "chip", textContent: item })));
}

function link(ctx, href, text) {
  const a = ctx.el("a", { href, textContent: text });
  if (/^https?:/.test(href)) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
}

/** Public URL of a language: root for the default language, /<lang>/ for the rest. */
export const pageUrl = (page, lang) =>
  new URL(lang === page.defaultLang ? "" : `${lang}/`, page.baseUrl).href;

/* ---------- <head> ---------- */

function setMeta(ctx, selector, attrs) {
  let m = ctx.$(selector, ctx.doc.head);
  if (!m) {
    m = ctx.el("meta");
    ctx.doc.head.querySelector("title").after(m);
  }
  for (const [k, v] of Object.entries(attrs)) m.setAttribute(k, v);
}

export function renderHead(ctx) {
  const { doc, d, page } = ctx;
  const { meta, profile, experience, education, skills } = d;
  const url = pageUrl(page, page.lang);

  doc.documentElement.lang = meta.lang;
  doc.title = meta.title;
  setMeta(ctx, 'meta[name="description"]', { name: "description", content: meta.description });
  setMeta(ctx, 'meta[name="author"]', { name: "author", content: profile.name });

  const gsv = ctx.$('meta[name="google-site-verification"]');
  if (page.googleSiteVerification) gsv.content = page.googleSiteVerification;
  else gsv?.remove();

  // canonical + hreflang (reciprocal on every page)
  ctx.$('link[rel="canonical"]').href = url;
  const anchor = ctx.$('link[rel="canonical"]');
  const alternates = [...page.languages, "x-default"].map((code) =>
    ctx.el("link", {
      rel: "alternate",
      hreflang: code,
      href: pageUrl(page, code === "x-default" ? page.defaultLang : code),
    })
  );
  anchor.after(...alternates);

  // Open Graph: each language gets its own link preview
  setMeta(ctx, 'meta[property="og:url"]', { property: "og:url", content: url });
  setMeta(ctx, 'meta[property="og:title"]', { property: "og:title", content: meta.title });
  setMeta(ctx, 'meta[property="og:description"]', { property: "og:description", content: meta.description });
  setMeta(ctx, 'meta[property="og:locale"]', { property: "og:locale", content: ogLocale(meta.locale) });
  setMeta(ctx, 'meta[property="og:image"]', { property: "og:image", content: new URL(`assets/og/og-${page.lang}.png`, page.baseUrl).href });
  setMeta(ctx, 'meta[property="og:image:alt"]', { property: "og:image:alt", content: meta.imageAlt });
  const ogLoc = ctx.$('meta[property="og:locale"]');
  for (const alt of page.alternateLocales) {
    const m = ctx.el("meta");
    m.setAttribute("property", "og:locale:alternate");
    m.setAttribute("content", ogLocale(alt));
    ogLoc.after(m);
  }

  // JSON-LD schema.org Person
  const sameAs = Object.values(profile.links || {}).filter(Boolean);
  const current = experience.find((j) => !j.end);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    description: meta.description,
    url, // no email: keep it out of plain text for spam bots
    address: { "@type": "PostalAddress", addressLocality: profile.location.split(",")[0].trim() },
    knowsAbout: [...new Set(skills.flatMap((s) => s.items))],
    ...(sameAs.length && { sameAs }),
    ...(current && { worksFor: { "@type": "Organization", name: current.company } }),
    alumniOf: [...new Set(education.map((e) => e.center.split(" · ")[0]))].map((name) => ({
      "@type": "EducationalOrganization",
      name,
    })),
  };
  ctx.$("#ld-person").textContent = JSON.stringify(ld);

  // Strings the browser JS needs at runtime
  const { menuOpen, menuClose, themeToDark, themeToLight } = d.ui;
  ctx.$("#ui-strings").textContent = JSON.stringify({ menuOpen, menuClose, themeToDark, themeToLight });

  // Root page only: redirect legacy ?lang=xx links to /xx/
  const redirect = ctx.$("#legacy-lang-redirect");
  if (page.lang === page.defaultLang) {
    const others = page.languages.filter((l) => l !== page.defaultLang);
    redirect.textContent =
      `(()=>{const l=new URLSearchParams(location.search).get("lang");` +
      `if(${JSON.stringify(others)}.includes(l))location.replace(l+"/"+location.hash)})()`;
  } else {
    redirect.remove();
  }
}

/* ---------- Simple texts marked in the template ---------- */

export function fillText(ctx) {
  for (const el of ctx.doc.querySelectorAll("[data-text]")) {
    el.textContent = format(get(ctx.d, el.dataset.text), ctx.vars);
  }
  for (const el of ctx.doc.querySelectorAll("[data-aria-label]")) {
    el.setAttribute("aria-label", format(get(ctx.d, el.dataset.ariaLabel), ctx.vars));
  }
}

/* ---------- Header ---------- */

export function renderNav(root, ctx) {
  const items = Object.entries(ctx.d.sections).flatMap(([key, s]) => {
    const section = ctx.$(`[data-section="${key}"]`);
    if (!section) return [];
    const li = ctx.el("li");
    li.append(ctx.el("a", { href: `#${section.id}`, textContent: s.nav }));
    return [li];
  });
  root.replaceChildren(...items);
}

/** Plain links between language pages (they work without JavaScript). */
export function renderLangSwitcher(root, ctx) {
  const { page } = ctx;
  root.replaceChildren(
    ...page.languages.map((code) => {
      const target = code === page.defaultLang ? "" : `${code}/`;
      const a = ctx.el("a", {
        href: page.prefix + target || "./",
        hreflang: code,
        lang: code,
        textContent: code.toUpperCase(),
        title: languageName(code),
      });
      // The accessible name starts with the visible text (WCAG 2.5.3): "EN · English"
      a.setAttribute("aria-label", `${code.toUpperCase()} · ${languageName(code)}`);
      if (code === page.lang) a.setAttribute("aria-current", "page");
      return a;
    })
  );
}

/* ---------- Sections ---------- */

export function renderSectionTitles(ctx) {
  Object.entries(ctx.d.sections).forEach(([key, s], i) => {
    const section = ctx.$(`[data-section="${key}"]`);
    const h2 = section?.querySelector("[data-section-title]");
    if (!h2) return;
    const num = ctx.el("span", { textContent: `${String(i + 1).padStart(2, "0")}.` });
    num.setAttribute("aria-hidden", "true");
    h2.id = `${section.id}-title`;
    h2.replaceChildren(num, ` ${s.title}`);
    section.setAttribute("aria-labelledby", h2.id);
  });
}

export function renderAbout(ctx) {
  ctx.$("[data-about-text]").replaceChildren(
    ...ctx.d.about.paragraphs.map((p) => {
      const el = ctx.el("p");
      richText(ctx, el, format(p, ctx.vars));
      return el;
    })
  );
  ctx.$("[data-facts]").replaceChildren(
    ...ctx.d.about.facts.map(({ label, value }) => {
      const div = ctx.el("div");
      div.append(
        ctx.el("dt", { textContent: format(label, ctx.vars) }),
        ctx.el("dd", { textContent: format(value, ctx.vars) })
      );
      return div;
    })
  );
}

export function renderEducation(root, ctx) {
  root.replaceChildren(
    ...ctx.d.education.map((ed) => {
      const el = cloneTpl(ctx, "tpl-education");
      ctx.$(".edu-title", el).textContent = ed.title;
      ctx.$(".edu-center", el).textContent = ed.center;
      setDate(ctx.$(".date-start", el), ed.start, ctx);
      setDate(ctx.$(".date-end", el), ed.end, ctx);
      return el;
    })
  );
}

export function renderExperience(root, ctx) {
  const { ui } = ctx.d;
  root.replaceChildren(
    ...ctx.d.experience.map((job) => {
      const el = cloneTpl(ctx, "tpl-experience");
      ctx.$(".job-role", el).textContent = job.role;
      ctx.$(".job-company", el).textContent = job.company;
      ctx.$(".job-location", el).textContent = job.location;
      setDate(ctx.$(".date-start", el), job.start, ctx);
      setDate(ctx.$(".date-end", el), job.end, ctx);
      ctx.$(".job-duration", el).textContent = `(${duration(job.start, job.end, ctx)})`;
      el.classList.toggle("is-current", !job.end);
      ctx.$(".job-highlights", el).replaceChildren(...job.highlights.map((h) => ctx.el("li", { textContent: h })));
      fillChips(ctx, ctx.$(".chips", el), job.stack, ui.techList);
      return el;
    })
  );
}

export function renderSkills(root, ctx) {
  root.replaceChildren(
    ...ctx.d.skills.map((group) => {
      const el = cloneTpl(ctx, "tpl-skill-group");
      ctx.$("h3", el).textContent = group.category;
      fillChips(ctx, ctx.$(".chips", el), group.items);
      return el;
    })
  );
}

export function renderProjects(root, ctx) {
  const { ui } = ctx.d;
  root.replaceChildren(
    ...ctx.d.projects.map((p, i) => {
      const el = cloneTpl(ctx, "tpl-project");
      el.dataset.tags = JSON.stringify(p.tags);
      ctx.$(".title-text", el).textContent = p.title;
      const badge = ctx.$(".badge", el);
      if (p.example) badge.textContent = ui.exampleBadge;
      else badge.remove();
      ctx.$(".project-desc", el).textContent = p.description;
      ctx.$(".project-cover span", el).textContent = p.title.charAt(0);
      // Cover colours cycle through the palette variants defined in styles.css
      ctx.$(".project-cover", el).dataset.cover = String(i % 4);
      fillChips(ctx, ctx.$(".chips", el), p.tags, ui.techList);

      const links = ctx.$(".project-links", el);
      if (p.demo) links.append(Object.assign(link(ctx, p.demo, ui.demo), { className: "text-link" }));
      if (p.repo) links.append(Object.assign(link(ctx, p.repo, ui.code), { className: "text-link" }));
      if (!links.children.length) links.remove();
      return el;
    })
  );
}

export const FILTER_ALL = "*";

export function renderFilters(root, ctx) {
  const tags = [FILTER_ALL, ...new Set(ctx.d.projects.flatMap((p) => p.tags))];
  root.replaceChildren(
    ...tags.map((tag) => {
      const b = ctx.el("button", {
        type: "button",
        className: "filter",
        textContent: tag === FILTER_ALL ? ctx.d.ui.filterAll : tag,
      });
      b.dataset.tag = tag;
      b.setAttribute("aria-pressed", String(tag === FILTER_ALL));
      return b;
    })
  );
}

/* ---------- Profile links: CV, email, social ---------- */

export function renderProfileLinks(ctx) {
  const { profile, ui } = ctx.d;

  // CV: without a configured file the button is removed (no broken links).
  for (const a of ctx.doc.querySelectorAll("[data-cv]")) {
    if (!profile.cv?.file) {
      a.remove();
      continue;
    }
    a.hidden = false;
    a.href = profile.cv.file;
    a.setAttribute("download", profile.cv.downloadName || "");
  }

  // Anti-spam: the email never appears in the HTML. It is stored reversed and base64-encoded
  // in data-mail; src/js/main.js decodes it on load and builds the mailto: link.
  for (const a of ctx.doc.querySelectorAll("[data-email]")) a.dataset.mail = encodeEmail(profile.email);

  const social = ctx.$("[data-social]");
  const items = Object.entries(profile.links || {})
    .filter(([, url]) => url)
    .map(([key, url]) => {
      const li = ctx.el("li");
      const a = link(ctx, url, "");
      const name = ui.social?.[key] || key;
      a.className = "icon-btn";
      a.setAttribute("aria-label", name);
      if (SOCIAL_ICONS[key]) {
        const svg = ctx.doc.createElementNS(SVG_NS, "svg");
        for (const [k, v] of Object.entries({ viewBox: "0 0 24 24", width: "22", height: "22", "aria-hidden": "true", class: "filled" })) {
          svg.setAttribute(k, v);
        }
        const path = ctx.doc.createElementNS(SVG_NS, "path");
        path.setAttribute("d", SOCIAL_ICONS[key]);
        svg.append(path);
        a.append(svg);
      } else {
        a.textContent = name;
      }
      li.append(a);
      return li;
    });
  if (items.length) {
    social.replaceChildren(...items);
    social.hidden = false;
  } else {
    social.remove();
  }
}

export const encodeEmail = (email) => Buffer.from([...email].reverse().join(""), "utf8").toString("base64");

/* ---------- Full page ---------- */

/** Adjusts relative URLs for pages in subfolders (/en/ → ../css/…). */
function rewriteRelativeUrls(ctx) {
  if (!ctx.page.prefix) return;
  const isRelative = (v) => v && !/^(#|[a-z][a-z0-9+.-]*:|\/|\?)/i.test(v);
  for (const el of ctx.doc.querySelectorAll("[href], [src]")) {
    for (const attr of ["href", "src"]) {
      const v = el.getAttribute(attr);
      if (isRelative(v)) el.setAttribute(attr, ctx.page.prefix + v);
    }
  }
}

/** Removes what was only needed for rendering: templates and marker attributes. */
function cleanup(ctx) {
  for (const t of ctx.doc.querySelectorAll("template")) t.remove();
  // Template comments (notes for whoever edits it, not for visitors)
  const walker = ctx.doc.createTreeWalker(ctx.doc, 128 /* NodeFilter.SHOW_COMMENT */);
  const comments = [];
  while (walker.nextNode()) comments.push(walker.currentNode);
  for (const c of comments) c.remove();
  const hooks = ["data-text", "data-aria-label", "data-section-title", "data-about-text", "data-facts", "data-nav", "data-cv", "data-email", "data-social", "data-education", "data-experience", "data-skills"];
  for (const attr of hooks) {
    for (const el of ctx.doc.querySelectorAll(`[${attr}]`)) el.removeAttribute(attr);
  }
}

/** Content errors: empty texts or unreplaced {variables}. */
function contentErrors(ctx) {
  const errors = [];
  for (const el of ctx.doc.querySelectorAll("[data-text]")) {
    const key = el.dataset.text;
    if (get(ctx.d, key) == null || get(ctx.d, key) === "") errors.push(`empty or missing text: "${key}"`);
  }
  for (const el of ctx.doc.querySelectorAll("[data-aria-label]")) {
    if (!get(ctx.d, el.dataset.ariaLabel)) errors.push(`empty or missing aria-label: "${el.dataset.ariaLabel}"`);
  }
  return errors;
}

export function renderPage(ctx) {
  const errors = contentErrors(ctx);
  renderHead(ctx);
  fillText(ctx);
  renderNav(ctx.$("[data-nav]"), ctx);
  renderSectionTitles(ctx);
  renderProfileLinks(ctx);
  renderAbout(ctx);
  renderEducation(ctx.$("[data-education]"), ctx);
  renderExperience(ctx.$("[data-experience]"), ctx);
  renderSkills(ctx.$("[data-skills]"), ctx);
  renderProjects(ctx.$("[data-projects]"), ctx);
  renderFilters(ctx.$("[data-filters]"), ctx);
  rewriteRelativeUrls(ctx);
  renderLangSwitcher(ctx.$("[data-langs]"), ctx); // last: its URLs are already relative to the page
  cleanup(ctx);

  // {variables} left unreplaced in the visible text
  const leftover = ctx.doc.body.textContent.match(/\{\w+\}/g);
  if (leftover) errors.push(`unreplaced variables: ${[...new Set(leftover)].join(", ")}`);
  return errors;
}

/* ---------- 404 page ---------- */

/**
 * A single 404 for the whole site (GitHub Pages limitation): rendered in the default
 * language with every language's strings embedded; a tiny script switches it by URL.
 * URLs are absolute (/steven-gomez/css/…) because it is served at any depth.
 */
export function renderNotFound(ctx, all) {
  const { doc, d, page } = ctx;
  const base = new URL(page.baseUrl).pathname;
  const strings = Object.fromEntries(
    page.languages.map((l) => {
      const x = all[l];
      return [
        l,
        {
          lang: x.meta.lang,
          title: `${x.notFound.title} · ${x.profile.name}`,
          heading: x.notFound.title,
          text: x.notFound.text,
          home: x.notFound.home,
          brand: format(x.ui.brandLabel, { name: x.profile.name, initials: x.profile.initials }),
          href: base + (l === page.defaultLang ? "" : `${l}/`),
        },
      ];
    })
  );

  const errors = contentErrors(ctx);
  doc.documentElement.lang = d.meta.lang;
  doc.title = strings[page.defaultLang].title;
  fillText(ctx);
  rewriteRelativeUrls({ ...ctx, page: { ...page, prefix: base } });
  for (const a of doc.querySelectorAll("[data-home]")) a.href = strings[page.defaultLang].href;

  ctx.$("[data-langs]").replaceChildren(
    ...page.languages.flatMap((l, i) => {
      const a = ctx.el("a", { href: strings[l].href, hreflang: l, lang: l, textContent: languageName(l) });
      return i ? [" · ", a] : [a];
    })
  );

  ctx.$("#not-found-i18n").textContent = JSON.stringify({ base, defaultLang: page.defaultLang, strings });
  ctx.$("#not-found-lang").textContent =
    `(()=>{const c=JSON.parse(document.getElementById("not-found-i18n").textContent);` +
    `const p=location.pathname,seg=p.startsWith(c.base)?p.slice(c.base.length).split("/")[0]:"";` +
    `const s=c.strings[seg];if(!s||seg===c.defaultLang)return;` +
    `const q=n=>document.querySelector('[data-nf="'+n+'"]');` +
    `document.documentElement.lang=s.lang;document.title=s.title;` +
    `q("title").textContent=s.heading;q("text").textContent=s.text;q("home").textContent=s.home;` +
    `q("brand").setAttribute("aria-label",s.brand);` +
    `for(const a of document.querySelectorAll("[data-home]"))a.href=s.href})()`;

  cleanup(ctx);
  return errors;
}
