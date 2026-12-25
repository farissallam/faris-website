// @ts-check
import { esc, inline, plain } from "./html.mjs";
import { pagePath, articlePath, otherLang, PAGE_KEYS, CASE_IDS, casePath } from "./routes.mjs";
import { trackingPage, trackingCasePage } from "./tracking-page.mjs";

/** @typedef {import("./layout.mjs").Ctx} Ctx */
/** @typedef {import("./layout.mjs").Page} Page */
/** @typedef {import("../../content/schema.mjs").Article} Article */

const pairs = (/** @type {typeof PAGE_KEYS[number]} */ key) => [
  { lang: /** @type {const} */ ("en"), path: pagePath("en", key) },
  { lang: /** @type {const} */ ("ar"), path: pagePath("ar", key) },
];

/** @param {Ctx} ctx @param {"en"|"ar"} lang @param {string} variant */
const ctaButton = (ctx, lang, variant = "primary") =>
  `<a class="btn btn-${variant}" href="${pagePath(lang, "contact")}">${esc(ctx.langs[lang].ui.ctaMain)}</a>`;

/** @param {Ctx} ctx @param {"en"|"ar"} lang @param {"eager"|"lazy"} loading */
function portrait(ctx, lang, loading) {
  const a = ctx.config.assets.avatar;
  return `<figure class="portrait">
      <img src="${a.w1254}" srcset="${a.w640} 640w, ${a.w1254} 1254w" sizes="(min-width: 900px) 460px, 86vw" width="${a.size}" height="${a.size}" alt="${esc(ctx.langs[lang].ui.avatarAlt)}"${loading === "eager" ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"'}>
    </figure>`;
}

/** Structured data about the person/brand. Only emitted in production builds (needs absolute URLs). */
function personLd(/** @type {Ctx} */ ctx, /** @type {"en"|"ar"} */ lang) {
  const o = ctx.config.origin;
  return {
    "@type": "Person",
    "@id": `${o}/#faris-sallam`,
    name: ctx.config.name[lang],
    jobTitle: ctx.config.jobTitle[lang],
    url: `${o}${pagePath(lang, "about")}`,
    image: `${o}${ctx.config.assets.avatar.w1254}`,
    sameAs: ctx.config.socials.map((x) => x.url),
  };
}

/** @param {Ctx} ctx @returns {{ page: Page, file: string }[]} */
export function buildAllPages(ctx) {
  /** @type {{ page: Page, file: string }[]} */
  const out = [];
  const add = (/** @type {Page} */ page, /** @type {string} */ file) => out.push({ page, file });

  add(entryPage(ctx), "index.html");
  for (const lang of /** @type {const} */ (["en", "ar"])) {
    add(homePage(ctx, lang), `${lang}/index.html`);
    add(servicesPage(ctx, lang), `${lang}/services/index.html`);
    add(articlesIndexPage(ctx, lang), `${lang}/articles/index.html`);
    add(aboutPage(ctx, lang), `${lang}/about/index.html`);
    add(contactPage(ctx, lang), `${lang}/contact/index.html`);
    add(trackingPage(ctx, lang, { portrait, pairs }), `${lang}/mobile-app-tracking/index.html`);
    for (const id of CASE_IDS) add(trackingCasePage(ctx, lang, id, { pairs }), `${lang}/mobile-app-tracking/${id}/index.html`);
    add(notFoundPage(ctx, lang), `${lang}/404.html`);
  }
  add(notFoundPage(ctx, "en", "/404.html"), "404.html");
  for (const a of ctx.articles) add(articlePage(ctx, a), `${a.lang}/articles/${a.slug}/index.html`);
  return out;
}

/* ---------------------------------------------------------------- entry */

/** `/` — the explicit default entry. English by default, honours the saved/browser language like the previous site did. */
function entryPage(/** @type {Ctx} */ ctx) {
  const en = ctx.langs.en;
  const script = `<script>(function(){var l=null;try{var q=new URLSearchParams(location.search).get("lang");if(q==="ar"||q==="en")l=q}catch(e){}if(!l){try{l=localStorage.getItem("fs-lang")}catch(e){}}if(l!=="ar"&&l!=="en"){l=(navigator.language||"").slice(0,2)==="ar"?"ar":"en"}var m={"#services":"services/","#about":"about/","#contact":"contact/"};location.replace("/"+l+"/"+(m[location.hash]||""))})();</script>
<noscript><meta http-equiv="refresh" content="0;url=/en/"></noscript>`;
  /** @type {Page} */
  const page = {
    lang: "en",
    path: "/",
    canonicalPath: "/en/",
    title: en.pages.home.meta.title,
    description: en.pages.home.meta.description,
    kind: "entry",
    headExtra: `${script}\n<link rel="stylesheet" href="${ctx.versions["/assets/css/site.css"] ? `/assets/css/site.css?v=${ctx.versions["/assets/css/site.css"]}` : "/assets/css/site.css"}">`,
    bodyClass: "entry",
    body: `<main id="main" class="entry-main">
  <p class="entry-name">Faris Sallam · <span lang="ar">فارس سلام</span></p>
  <p class="entry-links"><a class="btn btn-primary" href="/en/" hreflang="en">English</a> <a class="btn btn-ghost" href="/ar/" hreflang="ar" lang="ar">العربية</a></p>
</main>`,
  };
  return page;
}

/* ---------------------------------------------------------------- home */

function homePage(/** @type {Ctx} */ ctx, /** @type {"en"|"ar"} */ lang) {
  const c = ctx.langs[lang];
  const p = c.pages.home;
  const alt = pairs("home");
  const guide = ctx.articles.find((a) => a.lang === lang && a.slug === p.guides.article);
  if (!guide) throw new Error(`home.guides.article "${p.guides.article}" has no ${lang} article`);

  const cards = p.help.items
    .map(
      (it) => `<article class="card">
        <h3><a href="${pagePath(lang, "services")}#${it.id}">${esc(it.h3)}</a></h3>
        <p>${esc(it.text)}</p>
      </article>`,
    )
    .join("\n      ");
  const steps = p.process.steps
    .map((s) => `<li class="step"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`)
    .join("\n      ");

  const body = `<main id="main" tabindex="-1">
  <section class="hero band-navy">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <h1>${esc(p.h1)}</h1>
        <p class="lede">${esc(p.hero)}</p>
        <div class="actions">
          ${ctaButton(ctx, lang)}
          <a class="btn btn-ghost" href="${pagePath(lang, "services")}">${esc(c.ui.ctaServices)}</a>
        </div>
      </div>
      ${portrait(ctx, lang, "eager")}
    </div>
  </section>

  <section class="section band-paper" aria-labelledby="help-h">
    <div class="wrap">
      <h2 id="help-h">${esc(p.help.h2)}</h2>
      <div class="cards">
      ${cards}
      </div>
    </div>
  </section>

  <section class="section band-navy" aria-labelledby="process-h">
    <div class="wrap">
      <h2 id="process-h">${esc(p.process.h2)}</h2>
      <ol class="steps">
      ${steps}
      </ol>
    </div>
  </section>

  <section class="section band-paper" aria-labelledby="guides-h">
    <div class="wrap narrow">
      <h2 id="guides-h">${esc(p.guides.h2)}</h2>
      <p class="lede">${esc(p.guides.text)}</p>
      <p><a class="arrow-link" href="${articlePath(lang, guide.slug)}">${esc(p.guides.linkLabel)}</a></p>
    </div>
  </section>

  <section class="section band-navy closing" aria-labelledby="closing-h">
    <div class="wrap narrow center">
      <h2 id="closing-h">${esc(p.closing.h2)}</h2>
      <p class="lede">${esc(p.closing.text)}</p>
      <p>${ctaButton(ctx, lang)}</p>
    </div>
  </section>
</main>`;

  const o = ctx.config.origin;
  /** @type {Page} */
  const page = {
    lang,
    path: pagePath(lang, "home"),
    title: p.meta.title,
    description: p.meta.description,
    alternates: alt,
    switchHref: pagePath(otherLang(lang), "home"),
    navCurrent: "home",
    exactCurrent: true,
    preloadAvatar: true,
    body,
    jsonld: o
      ? [
          {
            "@context": "https://schema.org",
            "@graph": [
              personLd(ctx, lang),
              {
                "@type": "WebSite",
                "@id": `${o}${pagePath(lang, "home")}#website`,
                name: ctx.config.name[lang],
                url: `${o}${pagePath(lang, "home")}`,
                inLanguage: lang,
                publisher: { "@id": `${o}/#faris-sallam` },
              },
            ],
          },
        ]
      : [],
  };
  return page;
}

/* ------------------------------------------------------------ services */

function servicesPage(/** @type {Ctx} */ ctx, /** @type {"en"|"ar"} */ lang) {
  const c = ctx.langs[lang];
  const p = c.pages.services;
  const rows = p.items
    .map(
      (s) => `<article class="service" id="${s.id}" aria-labelledby="${s.id}-h">
        <h2 id="${s.id}-h">${esc(s.h2)}</h2>
        <dl class="facts">
          <div><dt>${esc(s.when.label)}</dt><dd>${esc(s.when.text)}</dd></div>
          <div><dt>${esc(s.review.label)}</dt><dd>${esc(s.review.text)}</dd></div>
          <div><dt>${esc(s.get.label)}</dt><dd>${esc(s.get.text)}</dd></div>
        </dl>${s.id === "tracking-attribution" ? `\n        <p><a class="arrow-link" href="${pagePath(lang, "tracking")}">${esc(ctx.langs[lang].pages.tracking.servicesLink)}</a></p>` : ""}
      </article>`,
    )
    .join("\n      ");

  /** @type {Page} */
  const page = {
    lang,
    path: pagePath(lang, "services"),
    title: p.meta.title,
    description: p.meta.description,
    alternates: pairs("services"),
    switchHref: pagePath(otherLang(lang), "services"),
    navCurrent: "services",
    exactCurrent: true,
    body: `<main id="main" tabindex="-1">
  <header class="page-head band-navy">
    <div class="wrap narrow">
      <h1>${esc(p.h1)}</h1>
      <p class="lede">${esc(p.intro)}</p>
    </div>
  </header>

  <section class="section band-paper" aria-label="${esc(p.h1)}">
    <div class="wrap narrow services">
      ${rows}
    </div>
  </section>

  <section class="section band-navy" aria-labelledby="bring-h">
    <div class="wrap narrow">
      <h2 id="bring-h">${esc(p.bring.h2)}</h2>
      <p class="lede">${esc(p.bring.text)}</p>
      <p>${ctaButton(ctx, lang)}</p>
    </div>
  </section>
</main>`,
  };
  return page;
}

/* ------------------------------------------------------------- articles */

function articlesIndexPage(/** @type {Ctx} */ ctx, /** @type {"en"|"ar"} */ lang) {
  const c = ctx.langs[lang];
  const p = c.pages.articlesIndex;
  const list = ctx.articles.filter((a) => a.lang === lang);
  const cards = list
    .map(
      (a) => `<article class="card article-card">
        <p class="chip">${esc(a.category)}</p>
        <h2><a href="${articlePath(lang, a.slug)}">${esc(a.h1)}</a></h2>
        <p>${esc(a.summary)}</p>
        <p><a class="arrow-link" href="${articlePath(lang, a.slug)}">${esc(p.cardCta)}</a></p>
      </article>`,
    )
    .join("\n      ");

  /** @type {Page} */
  const page = {
    lang,
    path: pagePath(lang, "articles"),
    title: p.meta.title,
    description: p.meta.description,
    alternates: pairs("articles"),
    switchHref: pagePath(otherLang(lang), "articles"),
    navCurrent: "articles",
    exactCurrent: true,
    body: `<main id="main" tabindex="-1">
  <header class="page-head band-navy">
    <div class="wrap narrow">
      <h1>${esc(p.h1)}</h1>
      <p class="lede">${esc(p.intro)}</p>
    </div>
  </header>
  <section class="section band-paper" aria-label="${esc(p.h1)}">
    <div class="wrap narrow">
      <div class="cards cards-1">
      ${cards}
      </div>
    </div>
  </section>
</main>`,
  };
  return page;
}

/** @param {import("../../content/schema.mjs").Block} b @param {"en"|"ar"} lang */
function renderBlock(b, lang) {
  if (b.type === "p") return `<p>${inline(b.text, lang)}</p>`;
  const tag = b.type;
  return `<${tag}>${b.items.map((i) => `<li>${inline(i, lang)}</li>`).join("")}</${tag}>`;
}

function articlePage(/** @type {Ctx} */ ctx, /** @type {Article} */ a) {
  const lang = a.lang;
  const c = ctx.langs[lang];
  const ui = c.ui;
  const showToc = a.sections.length >= 4;

  let n = 0;
  const sections = a.sections.map((s) => ({ ...s, n: s.numbered ? ++n : 0 }));

  const toc = showToc
    ? `<nav class="toc" aria-labelledby="toc-h">
        <p class="toc-title" id="toc-h">${esc(ui.toc)}</p>
        <ol>
          ${sections.map((s) => `<li${s.n ? ` data-n="${s.n}"` : ""}><a href="#${s.id}">${esc(s.heading)}</a></li>`).join("\n          ")}
        </ol>
      </nav>`
    : "";

  const body = sections
    .map(
      (s) => `<section class="sec${s.numbered ? "" : " sec-checklist"}" aria-labelledby="${s.id}">
          <h2 id="${s.id}"${s.n ? ` data-n="${s.n}"` : ""}>${esc(s.heading)}</h2>
          ${s.blocks.map((b) => renderBlock(b, lang)).join("\n          ")}
        </section>`,
    )
    .join("\n        ");

  const further = a.furtherReading.length
    ? `<section class="sec further" aria-labelledby="further-h">
          <h2 id="further-h">${esc(ui.furtherReading)}</h2>
          <ul>${a.furtherReading.map((l) => `<li><a href="${esc(l.url)}" rel="noopener">${esc(l.label)}</a></li>`).join("")}</ul>
        </section>`
    : "";

  const date = a.datePublished
    ? ` <span class="sep" aria-hidden="true">·</span> <time datetime="${a.datePublished}">${esc(formatDate(a.datePublished, lang))}</time>`
    : "";

  const crumbs = `<nav class="crumbs" aria-label="${esc(ui.breadcrumb)}">
        <ol>
          <li><a href="${pagePath(lang, "home")}">${esc(ui.nav.home)}</a></li>
          <li><a href="${pagePath(lang, "articles")}">${esc(ui.nav.articles)}</a></li>
          <li aria-current="page"><span>${esc(a.h1)}</span></li>
        </ol>
      </nav>`;

  const o = ctx.config.origin;
  const url = o ? `${o}${articlePath(lang, a.slug)}` : "";
  const jsonld = o
    ? [
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: a.h1,
          description: plain(a.summary),
          inLanguage: lang,
          mainEntityOfPage: { "@type": "WebPage", "@id": url },
          image: `${o}${ctx.config.assets.og.path}`,
          author: { "@type": "Person", name: a.author, url: `${o}${pagePath(lang, "about")}` },
          ...(a.datePublished ? { datePublished: a.datePublished } : {}),
          ...(a.dateModified ? { dateModified: a.dateModified } : {}),
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: ui.nav.home, item: `${o}${pagePath(lang, "home")}` },
            { "@type": "ListItem", position: 2, name: ui.nav.articles, item: `${o}${pagePath(lang, "articles")}` },
            { "@type": "ListItem", position: 3, name: a.h1, item: url },
          ],
        },
      ]
    : [];

  const intro = a.intro.map((b) => renderBlock(b, lang)).join("\n          ");

  /** @type {Page} */
  const page = {
    lang,
    path: articlePath(lang, a.slug),
    title: a.meta.title,
    description: a.meta.description,
    ogType: "article",
    // No equivalent post in the other language: no article-level alternates, and the switch lands on that language's index.
    alternates: [],
    switchHref: pagePath(otherLang(lang), "articles"),
    navCurrent: "articles",
    exactCurrent: false,
    body: `<main id="main" tabindex="-1">
  <header class="page-head band-navy article-head">
    <div class="wrap narrow">
      ${crumbs}
      <p class="chip">${esc(a.category)}</p>
      <h1>${esc(a.h1)}</h1>
      <p class="lede">${esc(a.summary)}</p>
      <p class="byline">${esc(ui.by)} <a rel="author" href="${pagePath(lang, "about")}">${esc(a.author)}</a>${date}</p>
    </div>
  </header>

  <div class="band-paper article-wrap">
    <div class="wrap article-grid${showToc ? " has-toc" : ""}">
      ${toc}
      <article class="prose">
        <div class="intro">
          ${intro}
        </div>
        ${body}
        ${further}
        <p class="article-cta">${ctaButton(ctx, lang)}</p>
      </article>
    </div>
  </div>
</main>`,
    jsonld,
  };
  return page;
}

/** @param {string} iso @param {"en"|"ar"} lang */
function formatDate(iso, lang) {
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso + "T00:00:00Z"));
}

/* ---------------------------------------------------------------- about */

function aboutPage(/** @type {Ctx} */ ctx, /** @type {"en"|"ar"} */ lang) {
  const c = ctx.langs[lang];
  const p = c.pages.about;
  const o = ctx.config.origin;
  const secs = p.sections.map((s) => `<section class="sec"><h2>${esc(s.h2)}</h2><p>${esc(s.text)}</p></section>`).join("\n      ");

  /** @type {Page} */
  const page = {
    lang,
    path: pagePath(lang, "about"),
    title: p.meta.title,
    description: p.meta.description,
    alternates: pairs("about"),
    switchHref: pagePath(otherLang(lang), "about"),
    navCurrent: "about",
    exactCurrent: true,
    preloadAvatar: true,
    body: `<main id="main" tabindex="-1">
  <header class="page-head band-navy about-head">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <h1>${esc(p.h1)}</h1>
        <p class="lede">${esc(p.lead)}</p>
      </div>
      ${portrait(ctx, lang, "eager")}
    </div>
  </header>

  <section class="section band-paper" aria-label="${esc(p.h1)}">
    <div class="wrap narrow prose">
      ${secs}
      <p class="actions">
        ${ctaButton(ctx, lang, "navy")}
        <a class="arrow-link" href="${pagePath(lang, "articles")}">${esc(p.secondaryLink)}</a>
      </p>
    </div>
  </section>
</main>`,
    jsonld: o ? [{ "@context": "https://schema.org", ...personLd(ctx, lang) }] : [],
  };
  return page;
}

/* -------------------------------------------------------------- contact */

function contactPage(/** @type {Ctx} */ ctx, /** @type {"en"|"ar"} */ lang) {
  const c = ctx.langs[lang];
  const p = c.pages.contact;
  const ui = c.ui;
  const cfg = ctx.config;

  const messages = {
    required: p.required,
    invalidEmail: p.invalidEmail,
    invalidLink: p.invalidLink,
    tooLong: p.tooLong,
    pending: p.pending,
    success: p.success,
    failure: p.failure,
  };
  const previewNote = cfg.isProduction
    ? ""
    : ` data-preview-note="${esc("Preview build: inquiry delivery isn’t configured on this server (set WEB3FORMS_ACCESS_KEY or CONTACT_WEBHOOK_URL).")}"`;

  const direct = cfg.web3forms.key
    ? ` data-web3forms-key="${esc(cfg.web3forms.key)}" data-web3forms-endpoint="${esc(cfg.web3forms.endpoint)}"`
    : "";

  const optional = `<span class="opt">(${esc(p.optional)})</span>`;
  const stage = (/** @type {string} */ v, /** @type {string} */ label) =>
    `<label class="radio"><input type="radio" name="stage" value="${v}"><span>${esc(label)}</span></label>`;

  const booking = cfg.bookingUrl
    ? `<li><a href="${esc(cfg.bookingUrl)}" data-booking rel="noopener" target="_blank">${esc(ui.booking)}</a></li>`
    : "";

  /** @type {Page} */
  const page = {
    lang,
    path: pagePath(lang, "contact"),
    title: p.meta.title,
    description: p.meta.description,
    alternates: pairs("contact"),
    switchHref: pagePath(otherLang(lang), "contact"),
    navCurrent: "contact",
    exactCurrent: true,
    body: `<main id="main" tabindex="-1">
  <header class="page-head band-navy">
    <div class="wrap narrow">
      <h1>${esc(p.h1)}</h1>
      <p class="lede">${esc(p.intro)}</p>
    </div>
  </header>

  <section class="section band-paper" aria-label="${esc(p.h1)}">
    <div class="wrap contact-grid">
      <div class="form-card">
        <form class="form" id="contact-form" method="post" action="${cfg.contactEndpoint}" novalidate data-contact-form data-endpoint="${cfg.contactEndpoint}" data-lang="${lang}" data-messages="${esc(JSON.stringify(messages))}"${previewNote}${direct}>
          <div class="field">
            <label for="f-name">${esc(p.labels.name)}</label>
            <input id="f-name" name="name" type="text" autocomplete="name" maxlength="120" required aria-required="true" aria-describedby="f-name-err">
            <p class="err" id="f-name-err" hidden></p>
          </div>
          <div class="field">
            <label for="f-email">${esc(p.labels.email)}</label>
            <input id="f-email" name="email" type="email" autocomplete="email" inputmode="email" dir="ltr" maxlength="254" required aria-required="true" aria-describedby="f-email-err">
            <p class="err" id="f-email-err" hidden></p>
          </div>
          <div class="field">
            <label for="f-link">${esc(p.labels.link)} ${optional}</label>
            <input id="f-link" name="link" type="text" autocomplete="url" inputmode="url" dir="ltr" maxlength="500" placeholder="https://" aria-describedby="f-link-err">
            <p class="err" id="f-link-err" hidden></p>
          </div>
          <fieldset class="field stage">
            <legend>${esc(p.labels.stage)} ${optional}</legend>
            <div class="radios">
              ${stage("pre-launch", p.stages.preLaunch)}
              ${stage("live", p.stages.live)}
              ${stage("scaling", p.stages.scaling)}
              ${stage("other", p.stages.other)}
            </div>
          </fieldset>
          <div class="field">
            <label for="f-message">${esc(p.labels.message)}</label>
            <textarea id="f-message" name="message" rows="6" maxlength="5000" required aria-required="true" aria-describedby="f-message-help f-message-err"></textarea>
            <p class="help" id="f-message-help">${esc(p.labels.messageHelp)}</p>
            <p class="err" id="f-message-err" hidden></p>
          </div>
          <div class="hp" aria-hidden="true"><label>Leave this field empty <input type="text" name="botcheck" tabindex="-1" autocomplete="off"></label></div>
          <p class="note">${esc(p.dataNote)}</p>
          <button class="btn btn-navy" type="submit" data-label="${esc(p.submit)}">${esc(p.submit)}</button>
          <p class="status" data-status role="status" aria-live="polite"></p>
        </form>
        <div class="form-success" data-success hidden tabindex="-1" role="status"></div>
      </div>

      <aside class="alt" aria-labelledby="alt-h">
        <h2 id="alt-h">${esc(ui.otherWays)}</h2>
        <ul>
          ${booking}
          <li><a href="https://wa.me/${cfg.whatsapp.number}" rel="noopener" target="_blank">${esc(ui.whatsapp)}</a> <span class="ltr">${esc(cfg.whatsapp.display)}</span></li>
          <li><a href="${esc(cfg.social.linkedin)}" rel="me noopener" target="_blank">${esc(ui.linkedin)}</a></li>
        </ul>
      </aside>
    </div>
  </section>
</main>`,
  };
  return page;
}

/* ------------------------------------------------------------------ 404 */

function notFoundPage(/** @type {Ctx} */ ctx, /** @type {"en"|"ar"} */ lang, path = `/${lang}/404.html`) {
  const nf = ctx.langs[lang].ui.notFound;
  /** @type {Page} */
  const page = {
    lang,
    path,
    title: `${nf.h1} | ${ctx.config.name[lang]}`,
    description: nf.body,
    noindex: true,
    switchHref: pagePath(otherLang(lang), "home"),
    body: `<main id="main" tabindex="-1">
  <section class="section band-paper notfound">
    <div class="wrap narrow">
      <h1>${esc(nf.h1)}</h1>
      <p class="lede">${esc(nf.body)}</p>
      <p class="actions">
        <a class="btn btn-navy" href="${pagePath(lang, "home")}">${esc(nf.home)}</a>
        <a class="btn btn-outline" href="${pagePath(lang, "articles")}">${esc(nf.articles)}</a>
      </p>
    </div>
  </section>
</main>`,
  };
  return page;
}
