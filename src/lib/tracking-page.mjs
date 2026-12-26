// @ts-check
/**
 * /en/mobile-app-tracking/ and /ar/mobile-app-tracking/: the mobile app tracking & attribution landing page,
 * plus one full case-study page per project under it (/<lang>/mobile-app-tracking/<case-id>/).
 * Copy lives in content/tracking.{en,ar}.mjs; evidence images in content/tracking.evidence.mjs.
 *
 * Page flow (mobile first): hero → proof strip → problems → free review (+ sample) → case summaries → how it works →
 * about → FAQ → short form → in-page success. A sticky bottom bar (mobile) carries the primary action.
 *
 * Analytics hooks (see src/client/site.js): data-cta, data-whatsapp, data-booking, data-case-study, data-case-open,
 * data-evidence, data-expand, data-sample, data-form-id. No attribute here ever carries personal data.
 */
import { esc } from "./html.mjs";
import { pagePath, otherLang, casePath, CASE_IDS } from "./routes.mjs";
import { evidence } from "../../content/tracking.evidence.mjs";

/** @typedef {import("./layout.mjs").Ctx} Ctx */
/** @typedef {import("./layout.mjs").Page} Page */

const SERVICE = "mobile_app_tracking";
const CASE_LOC = /** @type {Record<string,string>} */ ({ "ride-hailing-kuwait": "kuwait", "services-marketplace-australia": "australia" });

/** @param {string} id @param {string} alt @param {"eager"|"lazy"} [loading] */
function img(id, alt, loading = "lazy") {
  const e = evidence[id];
  if (!e) throw new Error(`Unknown evidence image "${id}"`);
  return `<img src="${e.src}" width="${e.width}" height="${e.height}" alt="${esc(alt)}" loading="${loading}" decoding="async">`;
}

/** @param {string[]} items @param {string} [cls] */
const list = (items, cls = "") => `<ul${cls ? ` class="${cls}"` : ""}>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

/** Shared pieces: WhatsApp link, CTA, sticky bar, lightbox, JSON-LD. */
function helpers(/** @type {Ctx} */ ctx, /** @type {"en"|"ar"} */ lang, /** @type {string} */ ctaTarget) {
  const t = ctx.langs[lang].pages.tracking;
  const cfg = ctx.config;
  const wa = `https://wa.me/${cfg.whatsapp.number}?text=${encodeURIComponent(t.whatsappMessage)}`;
  const waLink = (/** @type {string} */ loc, /** @type {string} */ text, cls = "btn btn-ghost", /** @type {string} */ href = wa) =>
    `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener" data-whatsapp="${loc}">${esc(text)}</a>`;
  const cta = (/** @type {string} */ loc, /** @type {string} */ text, cls = "btn btn-primary") =>
    `<a class="${cls}" href="${ctaTarget}" data-cta="${loc}">${esc(text)}</a>`;
  const sticky = `<div class="sticky-cta" data-sticky hidden>
  <a class="btn btn-primary" href="${ctaTarget}" data-cta="sticky_mobile">${esc(t.sticky.cta)}</a>
  <a class="btn-wa" href="${esc(wa)}" target="_blank" rel="noopener" data-whatsapp="sticky_mobile" aria-label="${esc(t.sticky.whatsappLabel)}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.6.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.3-.4.700-1.400.100-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.200 5.200 5.200 0 0 0 1.100 2.800c.1.200 2.100 3.300 5.200 4.600 1.900.8 2.700.9 3.600.7a3 3 0 0 0 2-1.400 2.400 2.400 0 0 0 .2-1.400c-.1-.1-.2-.2-.5-.3Z"/></svg><span class="sr-only">${esc(t.sticky.whatsapp)}</span></a>
</div>`;
  return { t, cfg, wa, waLink, cta, sticky };
}

/** The tap-to-enlarge viewer shared by the evidence images (progressive enhancement: the links work without JS). */
const lightbox = (/** @type {string} */ close) => `<dialog class="lightbox" data-lightbox aria-label="${esc(close)}">
  <button class="lb-close" type="button" data-lb-close aria-label="${esc(close)}">×</button>
  <div class="lb-scroll"><img alt="" data-lb-img></div>
  <p class="lb-cap" data-lb-cap></p>
</dialog>`;

/** @param {Ctx} ctx @param {"en"|"ar"} lang @param {{ portrait: Function, pairs: Function }} h @returns {Page} */
export function trackingPage(ctx, lang, h) {
  const { t, cfg, wa, waLink, cta, sticky } = helpers(ctx, lang, "#review");
  const o = cfg.origin;
  const here = pagePath(lang, "tracking");
  const hero = t.hero;

  /* ---- hero: a quiet label, a two-tier headline (the key phrase is the loudest thing on screen), one action ---- */
  const av = cfg.assets.avatar;
  const heroHtml = `<header class="t-hero">
    <div class="wrap t-hero-grid">
      <div class="t-hero-copy">
        <p class="hero-id"><img class="avatar-xs" src="${av.w640}" width="44" height="44" alt="" loading="lazy" decoding="async"><span class="eyebrow">${esc(hero.eyebrow)}</span></p>
        <h1><span class="h1-lead">${esc(hero.h1Lead)}</span> <span class="h1-key">${esc(hero.h1Key)}</span></h1>
        <p class="lede">${esc(hero.lede)}</p>
        <div class="hero-cta">${cta("hero_primary", hero.ctaPrimary, "btn btn-primary btn-block")}
          <ul class="micro">${hero.micro.map((/** @type {string} */ m) => `<li>${esc(m)}</li>`).join("")}</ul>
          <p class="hero-links"><a class="arrow-link" href="#proof" data-cta="hero_secondary">${esc(hero.ctaSecondary)}</a> <span aria-hidden="true">·</span> ${waLink("hero", c(ctx, lang).whatsapp, "link-wa")}</p>
        </div>
      </div>
      <div class="hero-photo"><img src="${av.w640}" width="640" height="640" alt="${esc(ctx.langs[lang].ui.avatarAlt)}" loading="lazy" decoding="async"></div>
    </div>
  </header>`;

  const strip = `<section class="band-soft proof-strip" id="proof" aria-labelledby="strip-h">
    <div class="wrap">
      <h2 id="strip-h" class="strip-h">${esc(t.proofStrip.h2)}</h2>
      <ul class="stats">${t.proofStrip.items.map((/** @type {any} */ s) => `<li><strong dir="ltr">${esc(s.value)}</strong><span>${esc(s.label)}</span><em>${esc(s.project)}</em></li>`).join("")}</ul>
      <p class="platforms"><span>${esc(t.proofStrip.platforms.label)}</span> ${esc(t.proofStrip.platforms.text)}</p>
    </div>
  </section>`;

  /* ---- problems + consequences, one section ---- */
  const pr = t.problems;
  const problems = `<section class="section" aria-labelledby="prob-h">
    <div class="wrap">
      <h2 id="prob-h">${esc(pr.h2)}</h2>
      <p class="lede">${esc(pr.intro)}</p>
      <ul class="prob-grid">${pr.items.map((/** @type {any} */ i) => `<li><h3>${esc(i.h3)}</h3><p>${esc(i.text)}</p></li>`).join("")}</ul>
      <p class="soft">${esc(pr.note)}</p>
      <p>${cta("after_pain_points", pr.cta, "btn btn-navy")}</p>
    </div>
  </section>`;

  /* ---- the free review, made tangible with a sample ---- */
  const r = t.review, sm = r.sample;
  const review = `<section class="section band-soft" id="free-review" aria-labelledby="rev-h">
    <div class="wrap">
      <h2 id="rev-h">${esc(r.h2)}</h2>
      <p class="lede">${esc(r.lead)}</p>
      <ol class="review-rows">${r.items.map((/** @type {any} */ i) => `<li><div><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div></li>`).join("")}</ol>
      <p class="review-note"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3zm-3 9l2 2 4-4"/></svg><span><strong>${esc(r.note.strong)}</strong> ${esc(r.note.text)}</span></p>
      <p class="after-sample">${cta("free_review_section", r.cta, "btn btn-primary")}</p>
      <details class="sample" data-sample>
        <summary><span class="sample-toggle">${esc(r.sampleCta)}</span></summary>
        <article class="sample-doc" aria-labelledby="sample-h">
          <p class="chip">${esc(sm.label)}</p>
          <h3 id="sample-h">${esc(sm.h3)}</h3>
          <p>${esc(sm.scenario)}</p>
          <h4>${esc(sm.questionsH)}</h4>
          <ol>${sm.questions.map((/** @type {string} */ q) => `<li>${esc(q)}</li>`).join("")}</ol>
          <h4>${esc(sm.impactH)}</h4>
          <p>${esc(sm.impact)}</p>
          <h4>${esc(sm.nextH)}</h4>
          <p>${esc(sm.next)}</p>
          <p class="sample-close">${esc(sm.close)}</p>
          <p>${cta("sample_review", r.cta, "btn btn-primary")}</p>
        </article>
      </details>
    </div>
  </section>`;

  /* ---- case studies: executive summaries, full story one tap away ---- */
  const L = t.proof.labels;
  const summaries = t.proof.cases
    .map((/** @type {any} */ k) => {
      const s = k.summary;
      const loc = CASE_LOC[k.id];
      const href = casePath(lang, k.id);
      const shots = k.evidence.reduce((/** @type {number} */ n, /** @type {any} */ e) => n + (e.single ? 1 : 2), 0);
      return `<article class="case-card" id="${k.id}" aria-labelledby="${k.id}-h" data-case-study="${k.id}">
        <span class="chip">${esc(k.tag)}</span>
        <h3 id="${k.id}-h">${esc(s.headline)}</h3>
        <ul class="results">${s.results.map((/** @type {any} */ x) => `<li><strong dir="ltr">${esc(x.value)}</strong><span>${esc(x.label)}</span></li>`).join("")}</ul>
        <p><strong>${esc(L.problem)}.</strong> ${esc(s.problem)}</p>
        <p><strong>${esc(L.solution)}.</strong> ${esc(s.solution)}</p>
        <figure class="shot shot-card"><a class="shot-link" href="${evidence[s.visual.image].src}" data-evidence="${k.id}-summary" data-case-name="${k.id}" data-lb aria-label="${esc(s.visual.caption)}">${img(s.visual.image, s.visual.alt)}</a><figcaption>${esc(s.visual.caption)}</figcaption></figure>
        <details class="case-more" data-expand="${k.id}"><summary>${esc(L.context)}</summary><p class="small">${esc(k.meta)}</p><p class="small">${esc(s.caveat)}</p></details>
        <p class="case-link"><a class="arrow-link" href="${href}" data-case-open="${k.id}">${esc(L.view)}</a> <span class="shots-count">${esc(L.shots.replace("{n}", String(shots)))}</span></p>
        <p class="case-cta">${cta(`after_case_study_${loc}`, L.cta, "btn btn-navy")}</p>
      </article>`;
    })
    .join("\n      ");
  const proof = `<section class="section band-paper" id="case-studies" aria-labelledby="proof-h">
    <div class="wrap">
      <h2 id="proof-h">${esc(t.proof.h2)}</h2>
      <p class="lede">${esc(t.proof.intro)}</p>
      <div class="case-grid">${summaries}</div>
    </div>
  </section>`;

  /* ---- how it works ---- */
  const how = `<section class="section band-soft" aria-labelledby="how-h">
    <div class="wrap">
      <h2 id="how-h">${esc(t.how.h2)}</h2>
      <ol class="steps">${t.how.steps.map((/** @type {any} */ s) => `<li class="step"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("")}</ol>
      <p class="soft">${esc(t.how.note)}</p>
    </div>
  </section>`;

  /* ---- about ---- */
  const linkedin = cfg.social.linkedin;
  const a = t.about;
  const about = `<section class="section band-paper" aria-labelledby="who-h">
    <div class="wrap narrow about-mini">
      <div class="about-person"><img class="avatar-sm" src="${cfg.assets.avatar.w640}" width="96" height="96" alt="${esc(ctx.langs[lang].ui.avatarAlt)}" loading="lazy" decoding="async"><div><p class="who-name">${esc(cfg.name[lang])}</p><p class="who-role">${esc(a.role)}</p></div></div>
      <h2 id="who-h">${esc(a.h2)}</h2>
      <p>${esc(a.text)}</p>
      <p class="links"><a class="arrow-link" href="${pagePath(lang, "about")}">${esc(a.link)}</a> <a class="arrow-link" href="${esc(linkedin)}" target="_blank" rel="noopener me" data-outbound="linkedin">${esc(a.linkedin)}</a></p>
    </div>
  </section>`;

  /* ---- FAQ: five objections, the rest one tap away ---- */
  const faqItem = (/** @type {any} */ i) => `<details><summary>${esc(i.q)}</summary><p>${esc(i.a)}</p></details>`;
  const faq = `<section class="section band-soft" id="faq" aria-labelledby="faq-h">
    <div class="wrap narrow">
      <h2 id="faq-h">${esc(t.faq.h2)}</h2>
      <div class="faq">${t.faq.items.map(faqItem).join("")}</div>
      <details class="faq-more" data-expand="faq"><summary>${esc(t.faq.more)}</summary><div class="faq-groups">${t.faq.groups.map((/** @type {any} */ g) => `<h3 class="faq-group">${esc(g.h)}</h3><div class="faq">${g.items.map(faqItem).join("")}</div>`).join("")}</div></details>
      <p class="faq-still">${esc(t.faq.still.text)}</p>
      <p class="faq-actions">${cta("faq_end", t.faq.still.cta, "btn btn-primary")} ${waLink("faq_end", c(ctx, lang).whatsapp, "link-wa")}</p>
    </div>
  </section>`;

  /* ---- form ---- */
  const f = t.form;
  const messages = { required: f.required, invalidEmail: f.invalidEmail, invalidLink: f.invalidLink, invalidPhone: f.invalidPhone, tooLong: f.tooLong, pending: f.pending, failure: f.failure };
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
  const challengeOptions = f.challengeValues.map((/** @type {string} */ v, /** @type {number} */ i) => `<option value="${v}">${esc(f.challenges[i])}</option>`).join("");

  const booking = cfg.bookingUrl;
  const sx = t.success;
  const successHtml = `<h2 id="success-h">${esc(sx.h2)}</h2>
          <p class="lede">${esc(booking ? sx.textBook : sx.textNoBook)}</p>
          <p class="success-actions">${booking ? `<a class="btn btn-primary" href="${esc(booking)}" target="_blank" rel="noopener" data-booking="thank_you">${esc(sx.book)}</a> ` : ""}${waLink("thank_you", sx.whatsapp, booking ? "btn btn-outline" : "btn btn-primary", `https://wa.me/${cfg.whatsapp.number}?text=${encodeURIComponent(sx.whatsappMessage)}`)}</p>
          <h3>${esc(sx.nextH)}</h3>
          <ol class="steps-inline">${sx.next.map((/** @type {string} */ n) => `<li>${esc(n)}</li>`).join("")}</ol>`;

  const form = `<section class="section band-paper" id="review" aria-labelledby="form-h">
    <div class="wrap contact-grid">
      <div class="form-card" data-form-card>
        <h2 id="form-h">${esc(f.h2)}</h2>
        <p class="lede">${esc(f.intro)}</p>
        <form class="form" id="tracking-form" method="post" action="${cfg.contactEndpoint}" novalidate data-contact-form data-form-id="tracking-review" data-endpoint="${cfg.contactEndpoint}" data-lang="${lang}" data-service="${SERVICE}" data-messages="${esc(JSON.stringify(messages))}"${previewNote}${direct}>
          ${field("t-name", "name", f.labels.name, 'type="text" autocomplete="given-name" maxlength="120"', true)}
          ${field("t-link", "link", f.labels.link, 'type="text" autocomplete="url" inputmode="url" autocapitalize="none" spellcheck="false" dir="ltr" maxlength="500" placeholder="https://"', true, f.help.link)}
          ${field("t-email", "email", f.labels.email, 'type="email" autocomplete="email" inputmode="email" autocapitalize="none" dir="ltr" maxlength="254"', true)}
          <div class="field">
            <label for="t-challenge">${esc(f.labels.challenge)} ${opt}</label>
            <select id="t-challenge" name="challenge" data-fld="challenge" aria-describedby="t-challenge-err"><option value="">${esc(f.challengePlaceholder)}</option>${challengeOptions}</select>
            <p class="err" id="t-challenge-err" hidden></p>
          </div>
          <details class="more-fields" data-more-fields>
            <summary>${esc(f.moreSummary)}</summary>
            ${field("t-app", "app", f.labels.app, 'type="text" maxlength="120"')}
            ${field("t-country", "country", f.labels.country, 'type="text" autocomplete="country-name" maxlength="80"')}
            ${field("t-whatsapp", "whatsapp", f.labels.whatsapp, 'type="tel" autocomplete="tel" inputmode="tel" dir="ltr" maxlength="30"', false, f.help.whatsapp)}
            ${field("t-tools", "tools", f.labels.tools, 'type="text" maxlength="300"', false, f.help.tools)}
            <div class="field">
              <label for="t-message">${esc(f.labels.message)} ${opt}</label>
              <textarea id="t-message" name="message" data-fld="message" rows="4" maxlength="5000" aria-describedby="t-message-help t-message-err"></textarea>
              <p class="help" id="t-message-help">${esc(f.help.message)}</p>
              <p class="err" id="t-message-err" hidden></p>
            </div>
          </details>
          <div class="hp" aria-hidden="true"><label>Leave this field empty <input type="text" name="botcheck" tabindex="-1" autocomplete="off"></label></div>
          <button class="btn btn-primary btn-block" type="submit" data-label="${esc(f.submit)}">${esc(f.submit)}</button>
          <p class="reassure"><strong>${esc(f.reassure)}</strong> ${esc(f.next)}</p>
          <p class="note">${esc(f.privacy)}</p>
          <p class="status" data-status role="status" aria-live="polite"></p>
        </form>
        <div class="form-success" data-success data-rich hidden tabindex="-1" role="status" aria-labelledby="success-h">${successHtml}</div>
        <p class="wa-alt">${esc(f.whatsappText)}: ${waLink("final_form", c(ctx, lang).whatsapp, "link-wa")} <span class="ltr">${esc(cfg.whatsapp.display)}</span></p>
      </div>
    </div>
  </section>`;

  /* ---- structured data (production only: needs absolute URLs) ---- */
  const url = o ? `${o}${here}` : "";
  const faqAll = [...t.faq.items, ...t.faq.groups.flatMap((/** @type {any} */ g) => g.items)];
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
              mainEntity: faqAll.map((/** @type {any} */ i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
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
    themeColor: "#FFFFFF",
    preloadAvatar: false,
    headerCta: { href: "#review", label: t.header.cta, loc: "header" },
    body: `<main id="main" tabindex="-1" data-page-type="tracking_landing" data-service="${SERVICE}" data-lang="${lang}" data-variant="base" data-case-paths="${esc(JSON.stringify(Object.fromEntries(CASE_IDS.map((id) => [id, casePath(lang, id)]))))}">
  ${heroHtml}
  ${strip}
  ${problems}
  ${review}
  ${proof}
  ${how}
  ${about}
  ${faq}
  ${form}
</main>`,
    afterBody: `${sticky}\n${lightbox(t.proof.labels.close)}`,
    jsonld,
  };
  return page;
}

/** @param {Ctx} ctx @param {"en"|"ar"} lang */
function c(ctx, lang) { return ctx.langs[lang].ui; }

/**
 * Full case study: /<lang>/mobile-app-tracking/<id>/. Keeps every screenshot, the investigation, the results and the open items.
 * @param {Ctx} ctx @param {"en"|"ar"} lang @param {string} id @param {{ pairs: Function }} h @returns {Page}
 */
export function trackingCasePage(ctx, lang, id, h) {
  const landing = pagePath(lang, "tracking");
  const { t, cfg, waLink, cta, sticky } = helpers(ctx, lang, `${landing}#review`);
  const L = t.proof.labels;
  const k = t.proof.cases.find((/** @type {any} */ x) => x.id === id);
  if (!k) throw new Error(`Unknown case study "${id}"`);
  const here = casePath(lang, id);
  const o = cfg.origin;
  const loc = CASE_LOC[id];

  /** A before/after pair is shown as a switch (Before | After) so one dashboard fills the screen at a time. */
  const figure = (/** @type {any} */ shot, /** @type {string} */ label, /** @type {string} */ evId) => {
    const e = evidence[shot.image];
    return `<figure class="shot" data-ba-pane="${esc(label || "single")}">
          ${label ? `<span class="shot-label">${esc(label)}</span>` : ""}
          <a class="shot-link" href="${e.src}" target="_blank" rel="noopener" data-lb data-evidence="${esc(evId)}" data-case-name="${id}" aria-label="${esc(L.enlarge)}: ${esc(shot.caption)}">${img(shot.image, shot.alt)}</a>
          <figcaption>${esc(shot.caption)}</figcaption>
        </figure>`;
  };
  const evBlocks = k.evidence
    .map((/** @type {any} */ e) => {
      const figs = e.single
        ? `<div class="ba ba-single">${figure(e.single, "", e.id)}</div>`
        : `<div class="ba" data-ba data-ba-id="${esc(e.id)}" data-ba-before="${esc(L.before)}" data-ba-after="${esc(L.after)}">${figure(e.before, L.before, e.id)}${figure(e.after, L.after, e.id)}</div>`;
      return `<div class="ev" id="${id}-${e.id}"><h3>${esc(e.h4)}</h3><p class="ev-meaning"><strong>${esc(L.meaning)}:</strong> ${esc(e.meaning)}</p>${figs}<p class="ev-note">${esc(e.note)}</p></div>`;
    })
    .join("");

  const other = t.proof.cases.find((/** @type {any} */ x) => x.id !== id);
  const body = `<main id="main" tabindex="-1" data-page-type="tracking_case_study" data-service="${SERVICE}" data-lang="${lang}" data-case-study="${id}">
  <header class="page-head band-soft case-page-head">
    <div class="wrap narrow">
      <nav class="crumbs" aria-label="${esc(L.crumb)}"><a href="${landing}">${esc(t.footerLabel)}</a></nav>
      <span class="chip">${esc(k.tag)}</span>
      <h1>${esc(k.h3)}</h1>
      <p class="case-meta">${esc(k.meta)}</p>
      <p class="lede">${esc(k.intro)}</p>
      <p>${cta(`case_top_${loc}`, L.cta)}</p>
    </div>
  </header>
  <section class="glance band-paper" aria-labelledby="glance-h">
    <div class="wrap narrow">
      <h2 id="glance-h" class="glance-h">${esc(L.glance)}</h2>
      <dl class="glance-rows">
        <div><dt>${esc(L.problem)}</dt><dd>${esc(k.summary.problem)}</dd></div>
        <div><dt>${esc(L.solution)}</dt><dd>${esc(k.summary.solution)}</dd></div>
        <div><dt>${esc(L.result)}</dt><dd><ul class="results">${k.summary.results.map((/** @type {any} */ r) => `<li><strong dir="ltr">${esc(r.value)}</strong><span>${esc(r.label)}</span></li>`).join("")}</ul></dd></div>
      </dl>
      <p class="glance-caveat">${esc(k.summary.caveat)}</p>
      <nav class="jump" aria-label="${esc(L.jump)}"><span>${esc(L.jump)}</span>${["found", "did", "evidence", "results", "open"].map((x) => `<a href="#${id}-${x}">${esc(L.jumpItems[x])}</a>`).join("")}</nav>
    </div>
  </section>
  <section class="section band-paper case-main">
    <div class="wrap narrow case-body">
      <h2 id="${id}-found">${esc(L.found)}</h2>${list(k.found)}
      <h2 id="${id}-did">${esc(L.did)}</h2>${list(k.did)}
      <aside class="mid-cta"><p>${esc(L.midCta)}</p>${cta(`case_mid_${loc}`, L.cta, "btn btn-primary")}</aside>
      <h2 id="${id}-evidence">${esc(L.evidence)}</h2>
      ${evBlocks}
      <p class="img-note">${esc(L.imageNote)}</p>
      <h2 id="${id}-results">${esc(L.results)}</h2>
      <ul class="results">${k.results.map((/** @type {any} */ r) => `<li><strong dir="ltr">${esc(r.value)}</strong><span>${esc(r.label)}</span></li>`).join("")}</ul>
      <div class="open" id="${id}-open"><h2>${esc(L.open)}</h2>${list(k.open)}</div>
      <p class="role"><strong>${esc(L.role)}:</strong> ${esc(k.role)}</p>
    </div>
  </section>
  <section class="section band-soft center" aria-labelledby="cc-h">
    <div class="wrap narrow">
      <h2 id="cc-h">${esc(t.closing.h2)}</h2>
      <p class="lede">${esc(t.closing.text)}</p>
      <p>${cta(`after_case_study_${loc}`, L.cta)} ${waLink("case_bottom", ctx.langs[lang].ui.whatsapp)}</p>
      <p class="case-nav"><a class="arrow-link" href="${landing}">${esc(L.back)}</a> <a class="arrow-link" href="${casePath(lang, other.id)}">${esc(L.other)}</a></p>
    </div>
  </section>
</main>`;

  const jsonld = o
    ? [{ "@context": "https://schema.org", "@type": "Article", "@id": `${o}${here}#article`, headline: k.h3, description: k.page.description, inLanguage: lang, url: `${o}${here}`, author: { "@id": `${o}/#faris-sallam` }, isPartOf: { "@id": `${o}${landing}#service` } }]
    : [];

  /** @type {Page} */
  return {
    lang,
    path: here,
    title: k.page.title,
    description: k.page.description,
    ogType: "article",
    alternates: [
      { lang: "en", path: casePath("en", id) },
      { lang: "ar", path: casePath("ar", id) },
    ],
    switchHref: casePath(otherLang(lang), id),
    bodyClass: "page-tracking page-case",
    themeColor: "#FFFFFF",
    headerCta: { href: `${landing}#review`, label: t.header.cta, loc: "header" },
    body,
    afterBody: `${sticky}\n${lightbox(t.proof.labels.close)}`,
    jsonld,
  };
}
