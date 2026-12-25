import test, { before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { root, buildPreview, mockDestination, post } from "./helpers.mjs";
import { handleContact } from "../server/contact.mjs";
import { validateTrackingRequest, validateInquiry, CHALLENGES } from "../shared/validate.mjs";
import { langs } from "../content/index.mjs";
import { evidence } from "../content/tracking.evidence.mjs";

before(() => buildPreview());

const html = (lang) => readFileSync(join(root, "dist", lang, "mobile-app-tracking", "index.html"), "utf8");
const tracking = { form: "tracking-review", name: "Test Person", email: "test@example.com", link: "https://apps.apple.com/app/id123", challenge: "purchases_mismatch", botcheck: "", language: "en" };

/* ---------------------------------------------------------------- validation */

test("tracking request: only first name, app/website link and email are required; the challenge is optional", () => {
  const ok = validateTrackingRequest({ name: "A", email: "a@b.co", link: "play.google.com/store/apps/details?id=x" });
  assert.equal(ok.ok, true);
  assert.equal(ok.value.link, "https://play.google.com/store/apps/details?id=x", "a link without https:// is accepted and normalised");
  assert.deepEqual(Object.keys(ok.value).sort(), ["app", "challenge", "country", "email", "link", "message", "name", "source", "tools", "whatsapp"]);
  const bad = validateTrackingRequest({});
  assert.deepEqual(Object.keys(bad.errors).sort(), ["email", "link", "name"]);
  assert.equal(validateTrackingRequest({ name: "A", email: "a@b.co", link: "https://apps.apple.com/app/id1" }).ok, true, "no message, no challenge");
});

test("tracking request: personal email providers are accepted and the challenge must be a known option", () => {
  assert.equal(validateTrackingRequest({ name: "A", email: "founder@gmail.com", link: "example.com" }).ok, true);
  const r = validateTrackingRequest({ name: "A", email: "a@b.co", link: "example.com", challenge: "made_up" });
  assert.equal(r.ok, false); assert.equal(r.errors.challenge, "choice");
  for (const k of Object.keys(CHALLENGES)) assert.equal(validateTrackingRequest({ name: "A", email: "a@b.co", link: "example.com", challenge: k }).ok, true);
});

test("the general contact form keeps its own rules (message still required, link still optional)", () => {
  const r = validateInquiry({ name: "A", email: "a@b.co" });
  assert.equal(r.ok, false); assert.deepEqual(Object.keys(r.errors), ["message"]);
  assert.equal(validateInquiry({ name: "A", email: "a@b.co", message: "hi" }).ok, true);
});

test("tracking request: optional fields are checked when present", () => {
  const base = { name: "A", email: "a@b.co", link: "example.com" };
  const r = validateTrackingRequest({ ...base, whatsapp: "abc", app: "x".repeat(121) });
  assert.equal(r.ok, false);
  assert.equal(r.errors.whatsapp, "phone"); assert.equal(r.errors.app, "too_long");
  assert.equal(validateTrackingRequest({ ...base, link: "not a url" }).errors.link, "link");
  assert.equal(validateTrackingRequest({ ...base, whatsapp: "+20 109 284 9400" }).ok, true);
});

test("tracking request: only whitelisted, length-limited campaign tags survive", () => {
  const r = validateTrackingRequest({ name: "A", email: "a@b.co", link: "example.com", source: { utm_source: "linkedin", utm_campaign: "x".repeat(300), password: "nope", email: "leak@x.co", referrer: "linkedin.com" } });
  assert.equal(r.ok, true);
  assert.deepEqual(Object.keys(r.value.source).sort(), ["referrer", "utm_campaign", "utm_source"]);
  assert.equal(r.value.source.utm_campaign.length, 100);
});

/* ---------------------------------------------------------------- delivery */

test("tracking request is delivered through Web3Forms with its extra details and a distinct subject", async () => {
  const dest = await mockDestination();
  try {
    const r = await post(handleContact, { ...tracking, app: "Acme Rides", tools: "AppsFlyer, GA4", country: "Kuwait", whatsapp: "+965 5555 1234", link: "play.google.com/store/apps/details?id=x", message: "details", source: { utm_source: "linkedin", utm_campaign: "outreach-1" } }, { WEB3FORMS_ACCESS_KEY: "k", WEB3FORMS_ENDPOINT: dest.url });
    assert.equal(r.status, 200);
    const b = dest.received[0].body;
    assert.match(b.subject, /Free tracking review request: Test Person \(Acme Rides\)/);
    assert.equal(b.form, "tracking-review"); assert.equal(b.app_name, "Acme Rides"); assert.equal(b.analytics_and_ad_tools, "AppsFlyer, GA4");
    assert.equal(b.country, "Kuwait"); assert.equal(b.replyto, "test@example.com");
    assert.equal(b.main_challenge, CHALLENGES.purchases_mismatch, "the inbox shows the English label of the chosen challenge");
    assert.deepEqual(JSON.parse(b.campaign_source), { utm_source: "linkedin", utm_campaign: "outreach-1" });
  } finally { await dest.close(); }
});

test("tracking request through a webhook is structured JSON; invalid input never reaches the destination", async () => {
  const dest = await mockDestination();
  try {
    const bad = await post(handleContact, { ...tracking, email: "nope" }, { CONTACT_WEBHOOK_URL: dest.url });
    assert.equal(bad.status, 400); assert.equal(dest.received.length, 0);
    const ok = await post(handleContact, { ...tracking, source: { utm_source: "li" } }, { CONTACT_WEBHOOK_URL: dest.url });
    assert.equal(ok.status, 200);
    assert.equal(dest.received[0].body.form, "tracking-review"); assert.deepEqual(dest.received[0].body.source, { utm_source: "li" });
  } finally { await dest.close(); }
});

test("tracking request: honeypot delivers nothing; delivery failure is reported as failure", async () => {
  const dest = await mockDestination(() => ({ status: 500, json: { success: false } }));
  try {
    assert.equal((await post(handleContact, { ...tracking, botcheck: "bot" }, { WEB3FORMS_ACCESS_KEY: "k", WEB3FORMS_ENDPOINT: dest.url })).status, 200);
    assert.equal(dest.received.length, 0);
    assert.equal((await post(handleContact, tracking, { WEB3FORMS_ACCESS_KEY: "k", WEB3FORMS_ENDPOINT: dest.url })).status, 502);
  } finally { await dest.close(); }
});

/* ---------------------------------------------------------------- the page */

test("page exists in both languages with the right metadata, direction and one H1", () => {
  const t = { en: langs.en.pages.tracking, ar: langs.ar.pages.tracking };
  for (const lang of ["en", "ar"]) {
    const h = html(lang);
    assert.ok(h.includes(`<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}">`));
    assert.ok(h.includes(`<title>${t[lang].meta.title.replace(/&/g, "&amp;")}</title>`));
    assert.equal((h.match(/<h1[ >]/g) || []).length, 1);
    assert.ok(h.includes(`href="/${lang === "en" ? "ar" : "en"}/mobile-app-tracking/"`), "language switch points at the paired page");
    assert.ok(h.includes('href="#review"') && h.includes('id="review"'));
    assert.ok(t[lang].meta.description.length <= 170, `${lang} description length ${t[lang].meta.description.length}`);
  }
  assert.ok(html("en").includes("Do you know which ads bring you paying customers?"));
});

test("hero: primary CTA, risk-reduction microcopy and the evidence link come before the first proof section", () => {
  for (const lang of ["en", "ar"]) {
    const h = html(lang);
    const start = h.indexOf('<header class="page-head');
    const hero = h.slice(start, h.indexOf("</header>", start));
    assert.ok(hero.includes('data-cta="hero_primary"') && hero.includes('data-cta="hero_secondary"') && hero.includes('data-whatsapp="hero"'));
    assert.equal((hero.match(/<li>/g) || []).length, 3, "three reassurance lines");
    assert.ok(hero.indexOf('data-cta="hero_primary"') < hero.indexOf('class="micro"'));
  }
});

test("proof strip shows 0→5, 144 and 40+ with their projects; the TikTok comparison and 11%→55% live in the detailed case study", () => {
  for (const lang of ["en", "ar"]) {
    const h = html(lang);
    const strip = h.slice(h.indexOf('class="band-soft proof-strip"'), h.indexOf("</section>", h.indexOf('class="band-soft proof-strip"')));
    for (const v of ["0 → 5", "144", "40+"]) assert.ok(strip.includes(`>${v}</strong>`), `${lang}: ${v} in the strip`);
    assert.ok(!/70,834|11% → 55%/.test(h), `${lang}: the landing page must not headline the TikTok event comparison or the install share`);
    const full = readFileSync(join(root, "dist", lang, "mobile-app-tracking", "ride-hailing-kuwait", "index.html"), "utf8");
    assert.ok(full.includes("11% → 55%") && full.includes("70,834"), `${lang}: full case study keeps those numbers`);
  }
});

test("pain points and business impact are one section with four problems", () => {
  for (const lang of ["en", "ar"]) {
    const h = html(lang);
    const sec = h.slice(h.indexOf('aria-labelledby="prob-h"'), h.indexOf("</section>", h.indexOf('aria-labelledby="prob-h"')));
    assert.equal((sec.match(/<li><h3>/g) || []).length, 4);
    assert.ok(sec.includes('data-cta="after_pain_points"'));
  }
});

test("free review: deliverables, an illustrative sample (clearly labelled) and the no-access promise", () => {
  for (const lang of ["en", "ar"]) {
    const h = html(lang);
    const rev = h.slice(h.indexOf('id="free-review"'), h.indexOf("</section>", h.indexOf('id="free-review"')));
    assert.ok(rev.includes("data-sample") && rev.includes('class="sample-doc"') && rev.includes(langs[lang].pages.tracking.review.sample.label));
    assert.ok(rev.includes("200") && rev.includes("50"), "booking example numbers");
    assert.ok(rev.includes('data-cta="sample_review"') && rev.includes('data-cta="free_review_section"'));
    assert.equal((rev.match(/<ul class="ticks">\s*<li>/g) || []).length, 1);
  }
});

test("case studies: compact summaries on the landing page, full pages for each project, old anchors kept", () => {
  for (const lang of ["en", "ar"]) {
    const h = html(lang);
    for (const id of ["ride-hailing-kuwait", "services-marketplace-australia"]) {
      assert.ok(h.includes(`id="${id}"`) && h.includes(`data-case-study="${id}"`), `${lang}: summary anchor ${id}`);
      assert.ok(h.includes(`href="/${lang}/mobile-app-tracking/${id}/"`) && h.includes(`data-case-open="${id}"`));
      const page = readFileSync(join(root, "dist", lang, "mobile-app-tracking", id, "index.html"), "utf8");
      assert.equal((page.match(/<h1[ >]/g) || []).length, 1);
      assert.ok(page.includes(`href="/${lang === "en" ? "ar" : "en"}/mobile-app-tracking/${id}/"`), "language switch");
      assert.ok(page.includes(`href="/${lang}/mobile-app-tracking/#review"`) && page.includes('data-cta="sticky_mobile"'), "case page converts through the same form");
      assert.ok(/<img [^>]*evidence/.test(page) && page.includes("data-lb"), "screenshots and the viewer hook");
    }
    // Landing page stays short: summaries only, no full evidence galleries.
    assert.ok((h.match(/<img [^>]*src="\/assets\/evidence\//g) || []).length <= 2, `${lang}: at most one proof image per summary`);
    assert.ok(h.includes("data-case-paths"), "old #case-evidence anchors are redirected to the full page");
  }
});

test("sticky mobile bar and the header call to action", () => {
  for (const lang of ["en", "ar"]) {
    const h = html(lang);
    assert.ok(h.includes("data-sticky") && h.includes('data-cta="sticky_mobile"') && h.includes('data-whatsapp="sticky_mobile"'));
    assert.ok(h.includes('data-cta="header"'), "the generic Contact button is replaced by the review CTA on this page");
    assert.ok(readFileSync(join(root, "dist", lang, "about", "index.html"), "utf8").includes(`href="/${lang}/contact/" class="nav-cta"`), "other pages are unchanged");
  }
});

test("FAQ: five default objections, the rest behind one disclosure, structured data matches", () => {
  for (const lang of ["en", "ar"]) {
    const t = langs[lang].pages.tracking;
    assert.equal(t.faq.items.length, 5);
    const h = html(lang);
    const sec = h.slice(h.indexOf('id="faq"'), h.indexOf("</section>", h.indexOf('id="faq"')));
    const [defaults, more] = sec.split('<details class="faq-more"');
    assert.equal((defaults.match(/<details>/g) || []).length, 5);
    assert.equal((more.match(/<details>/g) || []).length, t.faq.extra.length);
  }
});

test("form: three required fields, one optional select, the rest in a collapsed section; success state with next steps", () => {
  for (const lang of ["en", "ar"]) {
    const h = html(lang);
    const form = h.slice(h.indexOf('<form class="form" id="tracking-form"'), h.indexOf("</form>"));
    const [front, more] = form.split('<details class="more-fields"');
    for (const n of ["name", "link", "email", "challenge"]) assert.ok(front.includes(`name="${n}"`), `${lang}: ${n} visible`);
    for (const n of ["app", "country", "whatsapp", "tools", "message"]) assert.ok(more.includes(`name="${n}"`) && !front.includes(`name="${n}"`), `${lang}: ${n} collapsed`);
    assert.equal((form.match(/ required aria-required="true"/g) || []).length, 3, "exactly three required fields");
    assert.equal((form.match(/<option /g) || []).length, 9, "placeholder + 8 challenges");
    assert.ok(form.includes('type="email"') && form.includes('inputmode="email"') && form.includes('autocomplete="given-name"') && form.includes('inputmode="url"'));
    assert.ok(form.includes('name="botcheck"') && form.includes('data-form-id="tracking-review"') && form.includes(langs[lang].pages.tracking.form.privacy));
    assert.ok(h.includes(langs[lang].pages.tracking.form.reassure));
    assert.ok(h.includes("data-success") && h.includes(langs[lang].pages.tracking.success.h2) && h.includes('data-whatsapp="thank_you"'));
    assert.ok(!h.includes('data-booking="thank_you"'), "no booking button while no booking URL is configured");
  }
});

test("WhatsApp links use the verified number and a prefilled message in the page language", () => {
  for (const lang of ["en", "ar"]) {
    const t = langs[lang].pages.tracking;
    const links = [...html(lang).matchAll(/href="(https:\/\/wa\.me\/[^"]+)"[^>]*data-whatsapp="([^"]+)"/g)].map((m) => [m[1], m[2]]);
    assert.ok(links.length >= 4, "hero, sticky, form and thank-you links");
    for (const [l, loc] of links) {
      const u = new URL(l.replace(/&amp;/g, "&"));
      assert.equal(u.pathname, "/201092849400");
      assert.equal(u.searchParams.get("text"), loc === "thank_you" ? t.success.whatsappMessage : t.whatsappMessage, loc);
    }
  }
});

const CASES = ["ride-hailing-kuwait", "services-marketplace-australia"];
const caseHtml = (lang, id) => readFileSync(join(root, "dist", lang, "mobile-app-tracking", id, "index.html"), "utf8");

test("evidence: every image exists, is a small WebP, and every one appears on a full case-study page with alt text and a caption", () => {
  const dir = join(root, "public", "assets", "evidence");
  const files = readdirSync(dir);
  for (const [id, e] of Object.entries(evidence)) {
    const f = e.src.split("/").pop();
    assert.ok(files.includes(f), `${id}: ${f} missing`);
    assert.ok(statSync(join(dir, f)).size < 150_000, `${id}: ${f} is too large for a page image`);
    assert.equal(readFileSync(join(dir, f)).subarray(8, 12).toString(), "WEBP", `${id}: not WebP`);
  }
  for (const lang of ["en", "ar"]) {
    const srcs = new Set();
    for (const id of CASES) {
      const h = caseHtml(lang, id);
      const imgs = [...h.matchAll(/<img [^>]*src="\/assets\/evidence\/[^>]*>/g)].map((m) => m[0]);
      for (const i of imgs) {
        assert.ok(/ alt="[^"]{40,}"/.test(i) && /width="\d+"/.test(i) && /height="\d+"/.test(i) && /loading="lazy"/.test(i), i);
        srcs.add(/src="([^"]+)"/.exec(i)[1]);
      }
      assert.equal((h.match(/<figcaption>/g) || []).length, imgs.length);
      assert.ok(h.includes("data-ba-id"), "before/after pairs are switchable");
    }
    assert.deepEqual([...srcs].sort(), Object.values(evidence).map((e) => e.src).sort(), `${lang}: every screenshot is kept`);
  }
});

test("confidentiality: no client names, personal addresses or internal details anywhere on the page", () => {
  const forbidden = [/otasky/i, /clean ?basket/i, /tocaan/i, /mega ?serve/i, /\bsaleh\b/i, /royal/i, /@gmail\.com/i, /farisnewsallam/i, /faressallam/i, /\bDRV\b/, /\bDriver\b/, /com\.tocaan/i, /809122195035510|6451006397/];
  for (const lang of ["en", "ar"]) {
    for (const h of [html(lang), ...CASES.map((id) => caseHtml(lang, id))]) for (const re of forbidden) assert.ok(!re.test(h), `${lang}: page contains ${re}`);
  }
});

test("copy makes no promise it can't back: no guarantees, no prices, no revenue targets", () => {
  for (const lang of ["en", "ar"]) for (const h of [html(lang), ...CASES.map((id) => caseHtml(lang, id))]) {
    const text = h.replace(/<[^>]+>/g, " ");
    assert.ok(!/100% accura|guarantee|\$\s?\d{3}|2,?000/i.test(text.replace(/70,834|1,000|2,544|4,597|4,400|94,600/g, "")), `${lang}: risky wording or price found`);
    assert.ok(!/18[×x]|\bSAR\s*\d{4,}/i.test(text), "no revenue multiples or real money amounts");
  }
});

test("tracking page is linked from the footer and the services page, and is part of the route table", () => {
  for (const lang of ["en", "ar"]) {
    assert.ok(readFileSync(join(root, "dist", lang, "index.html"), "utf8").includes(`href="/${lang}/mobile-app-tracking/"`));
    assert.ok(readFileSync(join(root, "dist", lang, "services", "index.html"), "utf8").includes(`href="/${lang}/mobile-app-tracking/"`));
  }
});
