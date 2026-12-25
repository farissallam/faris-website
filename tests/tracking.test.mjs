import test, { before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { root, buildPreview, mockDestination, post } from "./helpers.mjs";
import { handleContact } from "../server/contact.mjs";
import { validateTrackingRequest } from "../shared/validate.mjs";
import { langs } from "../content/index.mjs";
import { evidence } from "../content/tracking.evidence.mjs";

before(() => buildPreview());

const html = (lang) => readFileSync(join(root, "dist", lang, "mobile-app-tracking", "index.html"), "utf8");
const tracking = { form: "tracking-review", name: "Test Person", email: "test@example.com", message: "Meta purchases don't match our backend.", botcheck: "", language: "en" };

/* ---------------------------------------------------------------- validation */

test("tracking request: only name, email and the concern are required", () => {
  const ok = validateTrackingRequest({ name: "A", email: "a@b.co", message: "m" });
  assert.equal(ok.ok, true);
  assert.deepEqual(Object.keys(ok.value).sort(), ["app", "country", "email", "link", "message", "name", "source", "tools", "whatsapp"]);
  const bad = validateTrackingRequest({});
  assert.deepEqual(Object.keys(bad.errors).sort(), ["email", "message", "name"]);
});

test("tracking request: optional fields are checked when present", () => {
  const r = validateTrackingRequest({ name: "A", email: "a@b.co", message: "m", whatsapp: "abc", link: "not a url", app: "x".repeat(121) });
  assert.equal(r.ok, false);
  assert.equal(r.errors.whatsapp, "phone"); assert.equal(r.errors.link, "link"); assert.equal(r.errors.app, "too_long");
  assert.equal(validateTrackingRequest({ name: "A", email: "a@b.co", message: "m", whatsapp: "+20 109 284 9400" }).ok, true);
});

test("tracking request: only whitelisted, length-limited campaign tags survive", () => {
  const r = validateTrackingRequest({ name: "A", email: "a@b.co", message: "m", source: { utm_source: "linkedin", utm_campaign: "x".repeat(300), password: "nope", email: "leak@x.co", referrer: "linkedin.com" } });
  assert.equal(r.ok, true);
  assert.deepEqual(Object.keys(r.value.source).sort(), ["referrer", "utm_campaign", "utm_source"]);
  assert.equal(r.value.source.utm_campaign.length, 100);
});

/* ---------------------------------------------------------------- delivery */

test("tracking request is delivered through Web3Forms with its extra details and a distinct subject", async () => {
  const dest = await mockDestination();
  try {
    const r = await post(handleContact, { ...tracking, app: "Acme Rides", tools: "AppsFlyer, GA4", country: "Kuwait", whatsapp: "+965 5555 1234", link: "play.google.com/store/apps/details?id=x", source: { utm_source: "linkedin", utm_campaign: "outreach-1" } }, { WEB3FORMS_ACCESS_KEY: "k", WEB3FORMS_ENDPOINT: dest.url });
    assert.equal(r.status, 200);
    const b = dest.received[0].body;
    assert.match(b.subject, /Free tracking review request: Test Person \(Acme Rides\)/);
    assert.equal(b.form, "tracking-review"); assert.equal(b.app_name, "Acme Rides"); assert.equal(b.analytics_and_ad_tools, "AppsFlyer, GA4");
    assert.equal(b.country, "Kuwait"); assert.equal(b.replyto, "test@example.com");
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
  assert.ok(html("en").includes("Can you trust your app’s numbers before you scale the budget?"));
});

test("WhatsApp links use the verified number and a prefilled message in the page language", () => {
  for (const lang of ["en", "ar"]) {
    const links = [...html(lang).matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) => m[1]);
    assert.ok(links.length >= 2);
    for (const l of links) {
      const u = new URL(l.replace(/&amp;/g, "&"));
      assert.equal(u.pathname, "/201092849400");
      assert.equal(u.searchParams.get("text"), langs[lang].pages.tracking.whatsappMessage);
    }
  }
});

test("request form: required fields, optional fields, honeypot, privacy note, analytics hooks", () => {
  for (const lang of ["en", "ar"]) {
    const h = html(lang);
    const form = h.slice(h.indexOf('<form class="form" id="tracking-form"'), h.indexOf("</form>"));
    for (const n of ["name", "email", "app", "link", "tools", "country", "whatsapp", "message", "botcheck"]) assert.ok(form.includes(`name="${n}"`), `${lang}: field ${n}`);
    assert.equal((form.match(/ required aria-required="true"/g) || []).length, 3, "exactly three required fields");
    assert.ok(form.includes('data-form-id="tracking-review"') && form.includes(langs[lang].pages.tracking.form.privacy));
    assert.ok(h.includes('data-cta="hero_primary"') && h.includes('data-whatsapp="hero"') && h.includes('data-case-study="ride-hailing-kuwait"'));
  }
});

test("evidence: every image exists, is a small WebP with dimensions, alt text and a caption", () => {
  const dir = join(root, "public", "assets", "evidence");
  const files = readdirSync(dir);
  for (const [id, e] of Object.entries(evidence)) {
    const f = e.src.split("/").pop();
    assert.ok(files.includes(f), `${id}: ${f} missing`);
    assert.ok(statSync(join(dir, f)).size < 150_000, `${id}: ${f} is too large for a page image`);
    assert.equal(readFileSync(join(dir, f)).subarray(8, 12).toString(), "WEBP", `${id}: not WebP`);
  }
  for (const lang of ["en", "ar"]) {
    const h = html(lang);
    const imgs = [...h.matchAll(/<img [^>]*src="\/assets\/evidence\/[^>]*>/g)].map((m) => m[0]);
    assert.equal(imgs.length, Object.keys(evidence).length);
    for (const i of imgs) assert.ok(/ alt="[^"]{40,}"/.test(i) && /width="\d+"/.test(i) && /height="\d+"/.test(i) && /loading="lazy"/.test(i), i);
    assert.equal((h.match(/<figcaption>/g) || []).length, Object.keys(evidence).length);
  }
});

test("confidentiality: no client names, personal addresses or internal details anywhere on the page", () => {
  const forbidden = [/otasky/i, /clean ?basket/i, /tocaan/i, /mega ?serve/i, /\bsaleh\b/i, /royal/i, /@gmail\.com/i, /farisnewsallam/i, /faressallam/i, /\bDRV\b/, /\bDriver\b/, /com\.tocaan/i, /809122195035510|6451006397/];
  for (const lang of ["en", "ar"]) {
    const h = html(lang);
    for (const re of forbidden) assert.ok(!re.test(h), `${lang}: page contains ${re}`);
  }
});

test("copy makes no promise it can't back: no guarantees, no prices, no revenue targets", () => {
  for (const lang of ["en", "ar"]) {
    const text = html(lang).replace(/<[^>]+>/g, " ");
    assert.ok(!/100% accura|guarantee|\$\s?\d{3}|2,?000/i.test(text.replace(/70,834|1,000|2,544|4,597|4,400|94,600/g, "")), `${lang}: risky wording or price found`);
  }
});

test("tracking page is linked from the footer and the services page, and is part of the route table", () => {
  for (const lang of ["en", "ar"]) {
    assert.ok(readFileSync(join(root, "dist", lang, "index.html"), "utf8").includes(`href="/${lang}/mobile-app-tracking/"`));
    assert.ok(readFileSync(join(root, "dist", lang, "services", "index.html"), "utf8").includes(`href="/${lang}/mobile-app-tracking/"`));
  }
});
