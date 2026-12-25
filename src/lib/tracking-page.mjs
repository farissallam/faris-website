// @ts-check
/**
 * /en/mobile-app-tracking/ and /ar/mobile-app-tracking/ — the mobile app tracking & attribution landing page.
 * Copy lives in content/tracking.{en,ar}.mjs; evidence images in content/tracking.evidence.mjs.
 *
 * Analytics hooks (see src/client/site.js): data-cta, data-whatsapp, data-case-study, data-evidence, data-form-id.
 * No attribute here ever carries personal data.
 */
import { esc } from "./html.mjs";
import { pagePath, otherLang } from "./routes.mjs";
import { evidence } from "../../content/tracking.evidence.mjs";

/** @typedef {import("./layout.mjs").Ctx} Ctx */
/** @typedef {import("./layout.mjs").Page} Page */

const SERVICE = "mobile_app_tracking";

/** @param {string} id @param {"eager"|"lazy"} [loading] */
function img(id, alt, loading = "lazy") {
  const e = evidence[id];
  if (!e) throw new Error(`Unknown evidence image "${id}"`);
  return `<img src="${e.src}" width="${e.width}" height="${e.height}" alt="${esc(alt)}" loading="${loading}" decoding="async">`;
}

/** @param {any} shot @param {string} label @param {any} labels @param {string} caseName @param {string} evId */
function shotFigure(shot, label, labels, caseName, evId) {
  const e = evidence[shot.image];
  return `<figure class="shot">
          ${label ? `<span class="shot-label">${esc(label)}</span>` : ""}
          <a class="shot-link" href="${e.src}" target="_blank" rel="noopener" data-evidence="${esc(evId)}" data-case-name="${esc(caseName)}" aria-label="${esc(labels.enlarge)}: ${esc(shot.caption)}">${img(shot.image, shot.alt)}</a>
          <figcaption>${esc(shot.caption)}</figcaption>
        </figure>`;
}

/** @param {Ctx} ctx @param {"en"|"ar"} lang @param {{ portrait: Function, pairs: Function }} h @returns {Page} */
export function trackingPage(ctx, lang, h) {
  const c = ctx.langs[lang];
  const t = c.pages.tracking;
  const cfg = ctx.config;
  const o = cfg.origin;
  const here = pagePath(lang, "tracking");
  const wa = `https://wa.me/${cfg.whatsapp.number}?text=${encodeURIComponent(t.whatsappMessage)}`;
  const waLink = (/** @type {string} */ loc, /** @type {string} */ text, cls = "btn btn-ghost") =>
    `<a class="${cls}" href="${esc(wa)}" target="_blank" rel="noopener" data-whatsapp="${loc}">${esc(text)}</a>`;
  const cta = (/** @type {string} */ loc, /** @type {string} */ text, cls = "btn btn-primary") =>
    `<a class="${cls}" href="#review" data-cta="${loc}">${esc(text)}</a>`;

  const list = (/** @type {string[]} */ items, cls = "") => `<ul${cls ? ` class="${cls}"` : ""}>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

  /* ---- hero ---- */
  const hero = `<header class="page-head band-navy t-hero">
    <div class="wrap">
      <div class="hero-grid t-hero-grid">
        <div class="hero-copy">
          <p class="eyebrow">${esc(t.hero.eyebrow)}</p>
          <h1>${esc(t.hero.h1)}</h1>
          <p class="lede">${esc(t.hero.lede)}</p>
          <p class="actions">${cta("hero_primary", t.hero.ctaPrimary)} ${waLink("hero", t.hero.ctaSecondary)}</p>
        </div>
        ${h.portrait(ctx, lang, "eager")}
      </div>
      <div class="stats-block">
        <p class="stats-label">${esc(t.hero.statsLabel)}</p>
        <ul class="stats">${t.hero.stats.map((/** @type {any} */ s) => `<li><strong dir="ltr">${esc(s.value)}</strong><span>${esc(s.label)}</span></li>`).join("")}</ul>
        <a class="arrow-link" href="#${t.proof.cases[0].id}">${esc(t.hero.statsLink)}</a>
      </div>
      ${list(t.hero.trust, "trust")}
    </div>
  </header>`;

  /* ---- recognition + cost ---- */
  const signs = `<section class="section band-paper" aria-labelledby="signs-h">
    <div class="wrap narrow">
      <h2 id="signs-h">${esc(t.signs.h2)}</h2>
      ${list(t.signs.items, "ticks")}
      <p class="soft">${esc(t.signs.note)}</p>
    </div>
  </section>`;

  const cost = `<section class="section band-navy" aria-labelledby="cost-h">
    <div class="wrap">
      <h2 id="cost-h">${esc(t.cost.h2)}</h2>
      <p class="lede">${esc(t.cost.intro)}</p>
      <div class="cards cards-2">${t.cost.items.map((/** @type {any} */ i) => `<div class="card card-dark"><h3>${esc(i.h3)}</h3><p>${esc(i.text)}</p></div>`).join("")}</div>
    </div>
  </section>`;

  /* ---- case studies ---- */
  const L = t.proof.labels;
  const cases = t.proof.cases
    .map((/** @type {any} */ k) => {
      const evBlocks = k.evidence
        .map((/** @type {any} */ e) => {
          const figs = e.single
            ? `<div class="ba ba-single">${shotFigure(e.single, "", L, k.id, e.id)}</div>`
            : `<div class="ba">${shotFigure(e.before, L.before, L, k.id, e.id)}${shotFigure(e.after, L.after, L, k.id, e.id)}</div>`;
          return `<div class="ev" id="${k.id}-${e.id}"><h4>${esc(e.h4)}</h4>${figs}<p class="ev-note">${esc(e.note)}</p></div>`;
        })
        .join("");
      return `<article class="case" id="${k.id}" aria-labelledby="${k.id}-h" data-case-study="${k.id}">
      <header class="case-head">
        <span class="chip">${esc(k.tag)}</span>
        <h3 id="${k.id}-h">${esc(k.h3)}</h3>
        <p class="case-meta">${esc(k.meta)}</p>
        <p>${esc(k.intro)}</p>
      </header>
      <div class="case-cols">
        <div><h4>${esc(L.found)}</h4>${list(k.found)}</div>
        <div><h4>${esc(L.did)}</h4>${list(k.did)}</div>
      </div>
      <h4 class="case-sub">${esc(L.evidence)}</h4>
      ${evBlocks}
      <p class="img-note">${esc(L.imageNote)}</p>
      <h4 class="case-sub">${esc(L.results)}</h4>
      <ul class="results">${k.results.map((/** @type {any} */ r) => `<li><strong dir="ltr">${esc(r.value)}</strong><span>${esc(r.label)}</span></li>`).join("")}</ul>
      <div class="open"><h4>${esc(L.open)}</h4>${list(k.open)}</div>
      <p class="role"><strong>${esc(L.role)}:</strong> ${esc(k.role)}</p>
    </article>`;
    })
    .join("\n    ");

  const proof = `<section class="section band-paper" id="proof" aria-labelledby="proof-h">
    <div class="wrap">
      <h2 id="proof-h">${esc(t.proof.h2)}</h2>
      <p class="lede">${esc(t.proof.intro)}</p>
      ${cases}
      <div class="mid-cta"><p>${esc(t.proof.midCta)}</p>${cta("after_case_studies", t.hero.ctaPrimary, "btn btn-navy")}</div>
    </div>
  </section>`;

  /* ---- offer ---- */
  const services = `<section class="section band-soft" aria-labelledby="svc-h">
    <div class="wrap">
      <h2 id="svc-h">${esc(t.services.h2)}</h2>
      <p class="lede">${esc(t.services.intro)}</p>
      <ol class="ladder">${t.services.items.map((/** @type {any} */ i) => `<li><h3>${esc(i.h3)}</h3><p>${esc(i.text)}</p></li>`).join("")}</ol>
      <p class="soft">${esc(t.services.note)}</p>
    </div>
  </section>`;

  const r = t.review;
  const review = `<section class="section band-navy" id="free-review" aria-labelledby="rev-h">
    <div class="wrap">
      <h2 id="rev-h">${esc(r.h2)}</h2>
      <p class="lede">${esc(r.lead)}</p>
      <div class="rev-grid">
        <div><h3>${esc(r.includesH)}</h3>${list(r.includes, "ticks")}</div>
        <div><h3>${esc(r.provideH)}</h3>${list(r.provide)}<h3>${esc(r.noAccessH)}</h3><p>${esc(r.noAccess)}</p></div>
      </div>
      <h3 class="rev-next">${esc(r.nextH)}</h3>
      <ol class="steps">${r.next.map((/** @type {any} */ s) => `<li class="step"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("")}</ol>
    </div>
  </section>`;

  const devs = `<section class="section band-paper" aria-labelledby="dev-h">
    <div class="wrap narrow"><h2 id="dev-h">${esc(t.devs.h2)}</h2><p>${esc(t.devs.text)}</p></div>
  </section>`;

  const faq = `<section class="section band-soft" id="faq" aria-labelledby="faq-h">
    <div class="wrap narrow">
      <h2 id="faq-h">${esc(t.faq.h2)}</h2>
      <div class="faq">${t.faq.items.map((/** @type {any} */ i) => `<details><summary>${esc(i.q)}</summary><p>${esc(i.a)}</p></details>`).join("")}</div>
    </div>
  </section>`;

  const about = `<section class="section band-paper" aria-labelledby="who-h">
    <div class="wrap narrow about-mini">
      <div><h2 id="who-h">${esc(t.about.h2)}</h2><p>${esc(t.about.text)}</p><p><a class="arrow-link" href="${pagePath(lang, "about")}">${esc(t.about.link)}</a></p></div>
    </div>
  </section>`;

  /* ---- form ---- */
  const f = t.form;
  const messages = { required: f.required, invalidEmail: f.invalidEmail, invalidLink: f.invalidLink, invalidPhone: f.invalidPhone, tooLong: f.tooLong, pending: f.pending, success: f.success, failure: f.failure };
  const previewNote = cfg.isProduction
    ? ""
    : ` data-preview-note="${esc("Preview build: inquiry delivery isn’t configured on this server (set WEB3FORMS_ACCESS_KEY or CONTACT_WEBHOOK_URL).")}"`;
  const direct = cfg.web3forms.key ? ` data-web3forms-key="${esc(cfg.web3forms.key)}" data-web3forms-endpoint="${esc(cfg.web3forms.endpoint)}"` : "";
  const opt = `<span class="opt">(${esc(f.optional)})</span>`;
  const field = (/** @type {string} */ id, /** @type {string} */ name, /** @type {string} */ label, /** @type {string} */ attrs = "", required = false, help = "") =>
    `<div class="field">
            <label for="${id}">${esc(label)} ${required ? "" : opt}</label>
            <input id="${id}" name="${name}" data-fld="${name}" ${attrs}${required ? ' required aria-required="true"' : ""} aria-describedby="${help ? id + "-help " : ""}${id}-err">
            ${help ? `<p class="help" id="${id}-help">${esc(help)}</p>` : ""}
            <p class="err" id="${id}-err" hidden></p>
          </div>`;

  const form = `<section class="section band-soft" id="review" aria-labelledby="form-h">
    <div class="wrap contact-grid">
      <div class="form-card">
        <h2 id="form-h">${esc(f.h2)}</h2>
        <p class="lede">${esc(f.intro)}</p>
        <form class="form" id="tracking-form" method="post" action="${cfg.contactEndpoint}" novalidate data-contact-form data-form-id="tracking-review" data-endpoint="${cfg.contactEndpoint}" data-lang="${lang}" data-service="${SERVICE}" data-messages="${esc(JSON.stringify(messages))}"${previewNote}${direct}>
          ${field("t-name", "name", f.labels.name, 'type="text" autocomplete="name" maxlength="120"', true)}
          ${field("t-email", "email", f.labels.email, 'type="email" autocomplete="email" inputmode="email" dir="ltr" maxlength="254"', true)}
          ${field("t-app", "app", f.labels.app, 'type="text" maxlength="120"')}
          ${field("t-link", "link", f.labels.link, 'type="text" autocomplete="url" inputmode="url" dir="ltr" maxlength="500" placeholder="https://"')}
          ${field("t-tools", "tools", f.labels.tools, 'type="text" maxlength="300"', false, f.help.tools)}
          ${field("t-country", "country", f.labels.country, 'type="text" autocomplete="country-name" maxlength="80"')}
          ${field("t-whatsapp", "whatsapp", f.labels.whatsapp, 'type="tel" autocomplete="tel" inputmode="tel" dir="ltr" maxlength="30"', false, f.help.whatsapp)}
          <div class="field">
            <label for="t-message">${esc(f.labels.message)}</label>
            <textarea id="t-message" name="message" data-fld="message" rows="5" maxlength="5000" required aria-required="true" aria-describedby="t-message-help t-message-err"></textarea>
            <p class="help" id="t-message-help">${esc(f.help.message)}</p>
            <p class="err" id="t-message-err" hidden></p>
          </div>
          <div class="hp" aria-hidden="true"><label>Leave this field empty <input type="text" name="botcheck" tabindex="-1" autocomplete="off"></label></div>
          <p class="note">${esc(f.privacy)}</p>
          <button class="btn btn-navy" type="submit" data-label="${esc(f.submit)}">${esc(f.submit)}</button>
          <p class="status" data-status role="status" aria-live="polite"></p>
        </form>
        <div class="form-success" data-success hidden tabindex="-1" role="status"></div>
      </div>
      <aside class="alt" aria-label="${esc(c.ui.otherWays)}">
        <h2>${esc(c.ui.otherWays)}</h2>
        <p>${esc(f.whatsappText)}</p>
        <p>${waLink("form_aside", c.ui.whatsapp, "btn btn-outline")} <span class="ltr">${esc(cfg.whatsapp.display)}</span></p>
      </aside>
    </div>
  </section>`;

  const closing = `<section class="section band-navy center" aria-labelledby="close-h">
    <div class="wrap narrow"><h2 id="close-h">${esc(t.closing.h2)}</h2><p class="lede">${esc(t.closing.text)}</p><p>${cta("closing", t.closing.cta)}</p></div>
  </section>`;

  /* ---- structured data (production only: needs absolute URLs) ---- */
  const url = o ? `${o}${here}` : "";
  const jsonld = o
    ? [
        {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Service",
              "@id": `${url}#service`,
              name: t.serviceType,
              serviceType: t.serviceType,
              description: t.meta.description,
              inLanguage: lang,
              url,
              provider: { "@id": `${o}/#faris-sallam` },
              areaServed: ["SA", "AE", "QA", "KW", "EG"].map((code) => ({ "@type": "Country", name: code })),
            },
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              inLanguage: lang,
              mainEntity: t.faq.items.map((/** @type {any} */ i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
            },
          ],
        },
      ]
    : [];

  /** @type {Page} */
  const page = {
    lang,
    path: here,
    title: t.meta.title,
    description: t.meta.description,
    alternates: h.pairs("tracking"),
    switchHref: pagePath(otherLang(lang), "tracking"),
    bodyClass: "page-tracking",
    preloadAvatar: true,
    body: `<main id="main" tabindex="-1" data-page-type="tracking_landing" data-service="${SERVICE}" data-lang="${lang}">
  ${hero}
  ${signs}
  ${cost}
  ${proof}
  ${services}
  ${review}
  ${devs}
  ${faq}
  ${about}
  ${form}
  ${closing}
</main>`,
    jsonld,
  };
  return page;
}
