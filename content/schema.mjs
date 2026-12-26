// @ts-check
/**
 * Content model. Edit copy in content/en.mjs, content/ar.mjs and content/articles/**.
 * The types below are checked by editors (// @ts-check) and enforced at build time by validateContent().
 *
 * Inline links inside any text field use  [label](@route)  for internal pages or  [label](https://…)  for external.
 *   @home  @services  @articles  @about  @contact
 */

/** @typedef {"en"|"ar"} Lang */
/** @typedef {{ title: string, description: string }} Meta */
/** @typedef {{ label: string, text: string }} Labelled */

/**
 * @typedef {Object} Ui
 * @property {string} skip
 * @property {string} menu
 * @property {string} mainNav
 * @property {string} footerNav
 * @property {Record<"home"|"services"|"articles"|"about"|"contact", string>} nav
 * @property {string} switchLabel   label shown for the OTHER language
 * @property {string} switchName    accessible name for the switch
 * @property {string} ctaMain
 * @property {string} ctaServices
 * @property {string} footerTagline
 * @property {string} copyrightName
 * @property {string} avatarAlt
 * @property {string} linkedin
 * @property {string} socialNav
 * @property {string} whatsapp
 * @property {string} breadcrumb
 * @property {string} by
 * @property {string} toc
 * @property {string} furtherReading
 * @property {string} otherWays
 * @property {string} booking
 * @property {{ h1: string, body: string, home: string, articles: string }} notFound
 */

/**
 * @typedef {Object} ContactPage
 * @property {Meta} meta
 * @property {string} h1
 * @property {string} intro
 * @property {{ name: string, email: string, link: string, stage: string, message: string, messageHelp: string }} labels
 * @property {string} optional
 * @property {{ preLaunch: string, live: string, scaling: string, other: string }} stages
 * @property {string} submit
 * @property {string} pending
 * @property {string} success
 * @property {string} failure
 * @property {string} required
 * @property {string} invalidEmail
 * @property {string} invalidLink
 * @property {string} tooLong
 * @property {string} dataNote   OWNER REVIEW: must match the real delivery integration
 */

/**
 * @typedef {Object} Pages
 * @property {{ meta: Meta, h1: string, hero: string,
 *   help: { h2: string, items: { id: string, h3: string, text: string }[] },
 *   process: { h2: string, steps: { title: string, text: string }[] },
 *   guides: { h2: string, text: string, linkLabel: string, article: string },
 *   closing: { h2: string, text: string } }} home
 * @property {{ meta: Meta, h1: string, intro: string,
 *   items: { id: string, h2: string, when: Labelled, review: Labelled, get: Labelled }[],
 *   bring: { h2: string, text: string } }} services
 * @property {{ meta: Meta, h1: string, intro: string, cardCta: string }} articlesIndex
 * @property {{ meta: Meta, h1: string, lead: string, sections: { h2: string, text: string }[], secondaryLink: string }} about
 * @property {ContactPage} contact
 * @property {any} tracking   landing page copy, see content/tracking.en.mjs (structure must match across languages)
 */

/**
 * @typedef {Object} LangContent
 * @property {Lang} lang
 * @property {Ui} ui
 * @property {Pages} pages
 */

/** @typedef {{ type: "p", text: string } | { type: "ol"|"ul", items: string[] }} Block */
/**
 * @typedef {Object} Article
 * @property {Lang} lang
 * @property {string} slug
 * @property {Meta} meta
 * @property {string} h1
 * @property {string} summary            shown under the H1 and on the index card
 * @property {string} author
 * @property {string} category
 * @property {string|null} datePublished ISO date, ONLY when the real date is known (otherwise null: no date is shown or emitted)
 * @property {string|null} dateModified  ISO date of a meaningful revision, or null
 * @property {Block[]} intro
 * @property {{ id: string, heading: string, numbered: boolean, blocks: Block[] }[]} sections
 * @property {{ label: string, url: string }[]} furtherReading
 */

const ROUTES = ["home", "services", "articles", "about", "contact"]; // nav items only; "tracking" is a landing page linked from the footer and services

/**
 * @param {Record<Lang, LangContent>} langs
 * @param {Article[]} articles
 * @returns {string[]} list of problems (empty = valid)
 */
export function validateContent(langs, articles) {
  /** @type {string[]} */
  const problems = [];
  const need = (/** @type {unknown} */ v, /** @type {string} */ where) => {
    if (typeof v !== "string" || !v.trim()) problems.push(`${where}: missing or empty`);
  };
  const walk = (/** @type {any} */ obj, /** @type {string} */ path) => {
    if (obj == null) { problems.push(`${path}: missing`); return; }
    if (typeof obj === "string") { need(obj, path); return; }
    if (Array.isArray(obj)) { if (!obj.length) problems.push(`${path}: empty list`); obj.forEach((x, i) => walk(x, `${path}[${i}]`)); return; }
    if (typeof obj === "object") for (const k of Object.keys(obj)) walk(obj[k], `${path}.${k}`);
  };

  for (const lang of /** @type {Lang[]} */ (["en", "ar"])) {
    const c = langs[lang];
    if (!c) { problems.push(`missing language ${lang}`); continue; }
    walk(c.ui, `${lang}.ui`);
    walk(c.pages, `${lang}.pages`);
    for (const r of ROUTES) if (!(r in c.ui.nav)) problems.push(`${lang}.ui.nav.${r}: missing`);
    for (const key of ["home", "services", "articlesIndex", "about", "contact"]) {
      const m = /** @type {any} */ (c.pages)[key]?.meta;
      if (!m) continue;
      if (m.description && m.description.length > 200) problems.push(`${lang}.pages.${key}.meta.description is ${m.description.length} chars (aim for <=170)`);
    }
  }

  // Tracking landing page: same structure in both languages, every evidence image id known, case ids paired.
  const shape = (/** @type {any} */ o) =>
    Array.isArray(o) ? `[${o.length}${o[0] && typeof o[0] === "object" ? shape(o[0]) : ""}]` : o && typeof o === "object" ? `{${Object.keys(o).sort().map((k) => k + shape(o[k])).join(",")}}` : "";
  const te = langs.en?.pages.tracking, ta = langs.ar?.pages.tracking;
  if (te && ta) {
    const strip = (/** @type {any} */ t) => ({ ...t, proof: { ...t.proof, cases: t.proof.cases.map((/** @type {any} */ c) => ({ ...c, found: c.found.length, did: c.did.length, open: c.open.length, results: c.results.length, evidence: c.evidence.map((/** @type {any} */ e) => Object.keys(e).sort().join()) })) } });
    // list lengths differ legitimately only where noted; everything else must match structurally
    const a = shape(strip(te)), b = shape(strip(ta));
    if (a !== b) problems.push("tracking page: English and Arabic copy have different structures");
    for (const [i, c] of te.proof.cases.entries()) {
      if (c.id !== ta.proof.cases[i]?.id) problems.push(`tracking.proof.cases[${i}] ids differ between languages`);
      if (c.found.length !== ta.proof.cases[i].found.length || c.did.length !== ta.proof.cases[i].did.length || c.results.length !== ta.proof.cases[i].results.length) problems.push(`tracking case ${c.id}: lists differ in length between languages`);
    }
    if (te.faq.items.length !== ta.faq.items.length || JSON.stringify(te.faq.groups.map((g) => g.items.length)) !== JSON.stringify(ta.faq.groups.map((g) => g.items.length))) problems.push("tracking.faq: different number of questions between languages");
    if (te.faq.items.length > 6) problems.push("tracking.faq: keep the default list to about five objections; put the rest under faq.groups");
    if (te.form.challenges.length !== te.form.challengeValues.length || ta.form.challenges.length !== ta.form.challengeValues.length) problems.push("tracking.form: challenge labels and values must pair up");
  }

  // Services anchors must be paired by id across languages (home cards link to them)
  const enIds = langs.en?.pages.services.items.map((i) => i.id).join(",");
  const arIds = langs.ar?.pages.services.items.map((i) => i.id).join(",");
  if (enIds !== arIds) problems.push(`services item ids differ between languages: [${enIds}] vs [${arIds}]`);
  const enHelp = langs.en?.pages.home.help.items.map((i) => i.id).join(",");
  if (enHelp !== enIds) problems.push(`home.help ids must match services ids (${enHelp} vs ${enIds})`);

  const seen = new Set();
  for (const a of articles) {
    const where = `article ${a.lang}/${a.slug}`;
    const key = `${a.lang}/${a.slug}`;
    if (seen.has(key)) problems.push(`${where}: duplicate`);
    seen.add(key);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug)) problems.push(`${where}: slug must be lowercase-hyphenated ASCII`);
    for (const f of ["h1", "summary", "author", "category"]) need(/** @type {any} */ (a)[f], `${where}.${f}`);
    need(a.meta?.title, `${where}.meta.title`);
    need(a.meta?.description, `${where}.meta.description`);
    if (!a.intro?.length) problems.push(`${where}: no intro`);
    if (!a.sections?.length) problems.push(`${where}: no sections`);
    const ids = new Set();
    for (const s of a.sections ?? []) {
      if (!/^[a-z0-9-]+$/.test(s.id)) problems.push(`${where}: section id "${s.id}" must be ASCII a-z0-9-`);
      if (ids.has(s.id)) problems.push(`${where}: duplicate section id "${s.id}"`);
      ids.add(s.id);
      need(s.heading, `${where}.sections.${s.id}.heading`);
    }
    for (const d of [a.datePublished, a.dateModified]) if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) problems.push(`${where}: dates must be YYYY-MM-DD or null`);
    for (const l of a.furtherReading ?? []) if (!/^https:\/\//.test(l.url)) problems.push(`${where}: furtherReading url must be https`);
  }
  return problems;
}
