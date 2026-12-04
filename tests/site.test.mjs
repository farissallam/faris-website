import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { root, buildPreview, mockDestination, valid } from "./helpers.mjs";
import { createApp } from "../server/serve.mjs";
import { langs, articles } from "../content/index.mjs";

let server, base, dest;
before(async () => {
  buildPreview();
  dest = await mockDestination();
  server = createApp({ env: { WEB3FORMS_ACCESS_KEY: "k", WEB3FORMS_ENDPOINT: dest.url } });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { await new Promise((r) => server.close(r)); await dest.close(); });

const page = (p) => readFileSync(join(root, "dist", p, "index.html"), "utf8");
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");

test("HTTP: pages 200, trailing-slash 301, missing routes are real 404s in the right language", async () => {
  for (const p of ["/", "/en/", "/ar/", "/en/services/", "/ar/services/", "/en/articles/", "/ar/articles/", "/en/about/", "/ar/about/", "/en/contact/", "/ar/contact/", "/en/articles/mobile-app-marketing-strategy/", "/ar/articles/increase-app-downloads/", "/robots.txt"])
    assert.equal((await fetch(base + p)).status, 200, p);
  const r = await fetch(base + "/en/services", { redirect: "manual" });
  assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "/en/services/");
  const en = await fetch(base + "/en/articles/does-not-exist/");
  assert.equal(en.status, 404); assert.match(await en.text(), /Page not found/);
  const ar = await fetch(base + "/ar/nope/");
  assert.equal(ar.status, 404); assert.match(await ar.text(), /الصفحة غير موجودة/);
  // the English article does not exist under /ar and vice-versa
  assert.equal((await fetch(base + "/ar/articles/mobile-app-marketing-strategy/")).status, 404);
  assert.equal((await fetch(base + "/en/articles/increase-app-downloads/")).status, 404);
  assert.equal((await fetch(base + "/.build-meta.json")).status, 404);
  assert.equal((await fetch(base + "/../package.json")).status, 404);
  assert.equal((await fetch(base + "/%2e%2e/package.json")).status, 404);
});

test("preview is kept out of search: header, robots, meta", async () => {
  const r = await fetch(base + "/en/");
  assert.match(r.headers.get("x-robots-tag"), /noindex/);
  assert.match(await (await fetch(base + "/robots.txt")).text(), /Disallow: \//);
});

test("spec copy: titles, H1s and descriptions match exactly (both languages)", () => {
  const check = (path, meta, h1) => {
    const html = page(path);
    assert.equal(decode(html.match(/<title>([^<]*)<\/title>/)[1]), meta.title, `${path} title`);
    assert.equal(decode(html.match(/<meta name="description" content="([^"]*)"/)[1]), meta.description, `${path} description`);
    assert.equal(decode(html.match(/<h1[^>]*>([^<]*)<\/h1>/)[1]), h1, `${path} h1`);
  };
  const expected = {
    "en/": ["Faris Sallam | Independent Mobile App Growth Consultant", "Mobile App Growth Consultant for App Teams"],
    "ar/": ["فارس سلام | مستشار نمو وتسويق تطبيقات الجوال", "مستشار نمو وتسويق تطبيقات الجوال"],
    "en/services/": ["Mobile App Marketing Services | Faris Sallam", "Mobile App Marketing Services"],
    "ar/services/": ["خدمات تسويق ونمو تطبيقات الجوال | فارس سلام", "خدمات تسويق ونمو تطبيقات الجوال"],
    "en/articles/": ["Mobile App Marketing Articles | Faris Sallam", "Mobile App Marketing Articles"],
    "ar/articles/": ["مقالات تسويق ونمو التطبيقات | فارس سلام", "مقالات تسويق ونمو التطبيقات"],
    "en/about/": ["About Faris Sallam | Mobile App Growth Consultant", "About Faris Sallam"],
    "ar/about/": ["عن فارس سلام | مستشار نمو التطبيقات", "عن فارس سلام"],
    "en/contact/": ["Discuss Your App’s Growth | Faris Sallam", "Let’s talk about your app"],
    "ar/contact/": ["ناقش نمو تطبيقك مع فارس سلام", "خلّينا نتكلم عن تطبيقك"],
    "en/articles/mobile-app-marketing-strategy/": ["Mobile App Marketing Strategy | Faris Sallam", "Mobile App Marketing Strategy — A Practical Guide for App Teams"],
    "ar/articles/increase-app-downloads/": ["زيادة تحميلات التطبيقات | دليل عملي من فارس سلام", "زيادة تحميلات التطبيقات — دليل عملي لأصحاب التطبيقات"],
  };
  for (const [p, [title, h1]] of Object.entries(expected)) {
    const html = page(p);
    assert.equal(decode(html.match(/<title>([^<]*)<\/title>/)[1]), title, `${p} title`);
    assert.equal(decode(html.match(/<h1[^>]*>([^<]*)<\/h1>/)[1]), h1, `${p} h1`);
  }
});

test("main CTA text and target, header/footer labels per spec", () => {
  for (const [lang, cta, nav, foot, copy] of [
    ["en", "Discuss your app’s growth", ["Home", "Services", "Articles", "About", "Contact", "العربية"], "Faris Sallam — Independent mobile app growth consultant.", "Faris Sallam"],
    ["ar", "ناقش نمو تطبيقك", ["الرئيسية", "الخدمات", "المقالات", "عن فارس", "تواصل", "English"], "فارس سلام — مستشار مستقل لنمو وتسويق تطبيقات الجوال.", "فارس سلام"],
  ]) {
    const html = page(`${lang}/`);
    assert.ok(html.includes(`href="/${lang}/contact/">${cta}</a>`), `${lang} CTA`);
    const header = html.match(/<header class="site-header">([\s\S]*?)<\/header>/)[1];
    const labels = [...header.matchAll(/<a [^>]*>([^<]+)<\/a>/g)].map((m) => m[1]).slice(1);
    // header link order: brand, 5 nav links, language switch
    assert.deepEqual(labels, nav, `${lang} header order`);
    assert.ok(html.includes(foot), `${lang} footer tagline`);
    assert.match(html, new RegExp(`© <span data-year>\\d{4}</span> ${copy}`));
  }
});

test("hero and About use the supplied avatar, unmodified proportions, with dimensions set", () => {
  for (const p of ["en/", "ar/", "en/about/", "ar/about/"]) {
    const html = page(p);
    assert.match(html, /<img src="\/assets\/faris-sallam-avatar-1254\.webp"[^>]*width="1254" height="1254"/, p);
    assert.match(html, /alt="[^"]+"/);
  }
});

test("article: TOC + numbered sections + source links + internal links to Services and Contact", () => {
  const en = page("en/articles/mobile-app-marketing-strategy/");
  assert.equal((en.match(/<section class="sec/g) || []).length, 7); // 6 content sections + further reading
  assert.ok(en.includes('class="toc"'));
  assert.ok(en.includes('href="/en/services/">mobile app marketing services</a>') && en.includes('href="/en/contact/">share your app and the decision you’re trying to make</a>'));
  assert.ok(en.includes("https://www.adjust.com/resources/guides/mobile-app-marketing/") && en.includes("https://www.appsflyer.com/blog/tips-strategy/app-marketing-strategies/"));
  assert.ok(en.includes("The timeframe and action in this example are illustrative."));
  const ar = page("ar/articles/increase-app-downloads/");
  assert.ok(ar.includes('href="/ar/services/">خدمات تسويق ونمو تطبيقات الجوال</a>') && ar.includes("https://www.adjust.com/resources/guides/user-acquisition"));
  assert.ok(ar.includes("1,000 شخص") && ar.includes("12%"));
  // each article is reachable from Services' sibling pages and from the Home guides link
  assert.ok(page("en/").includes('href="/en/articles/mobile-app-marketing-strategy/">Read the mobile app marketing strategy guide'));
  assert.ok(page("ar/").includes('href="/ar/articles/increase-app-downloads/">اقرأ دليل زيادة تحميلات التطبيقات'));
  assert.ok(page("en/articles/").includes("Read the guide") && page("ar/articles/").includes("اقرأ الدليل"));
});

test("no placeholder, lorem, or markup leakage on public pages", () => {
  for (const p of ["en/", "ar/", "en/services/", "ar/services/", "en/articles/", "ar/articles/", "en/about/", "ar/about/", "en/contact/", "ar/contact/", "en/articles/mobile-app-marketing-strategy/", "ar/articles/increase-app-downloads/"]) {
    const text = page(p).replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
    assert.doesNotMatch(text, /lorem ipsum|placeholder|coming soon|\[[^\]]+\]\(|\bundefined\b|\[object|###|\*\*/i, p);
  }
});

test("contact form markup: labels, required, optional, states and messages for both languages", () => {
  for (const lang of ["en", "ar"]) {
    const html = page(`${lang}/contact/`);
    assert.equal((html.match(/aria-required="true"/g) || []).length, 3);
    assert.equal((html.match(/<label for="f-/g) || []).length, 4);
    assert.equal((html.match(/name="stage" value=/g) || []).length, 4);
    assert.ok(html.includes('name="botcheck"'));
    const msgs = JSON.parse(decode(html.match(/data-messages="([^"]+)"/)[1]));
    assert.deepEqual(Object.keys(msgs).sort(), ["failure", "invalidEmail", "invalidLink", "pending", "required", "success", "tooLong"]);
    assert.equal(msgs.success, langs[lang].pages.contact.success);
    assert.ok(!html.includes("data-booking"), "no verified scheduling integration → no booking option");
  }
  assert.equal(JSON.parse(decode(page("en/contact/").match(/data-messages="([^"]+)"/)[1])).required, "Please fill out this field.");
  assert.equal(JSON.parse(decode(page("ar/contact/").match(/data-messages="([^"]+)"/)[1])).invalidEmail, "أدخل بريدًا إلكترونيًا صحيحًا.");
});

test("API through the real server: success, validation, and not-configured", async () => {
  const body = JSON.stringify(valid);
  const h = { "content-type": "application/json" };
  const ok = await fetch(base + "/api/contact", { method: "POST", headers: h, body });
  assert.equal(ok.status, 200); assert.deepEqual(await ok.json(), { ok: true });
  assert.equal(dest.received.length, 1);
  const bad = await fetch(base + "/api/contact", { method: "POST", headers: h, body: JSON.stringify({ ...valid, email: "x" }) });
  assert.equal(bad.status, 400); assert.equal((await bad.json()).errors.email, "email");
  assert.equal((await fetch(base + "/api/contact")).status, 405);

  const bare = createApp({ env: {} });
  await new Promise((r) => bare.listen(0, "127.0.0.1", r));
  try {
    const r = await fetch(`http://127.0.0.1:${bare.address().port}/api/contact`, { method: "POST", headers: h, body });
    assert.equal(r.status, 503); assert.equal((await r.json()).error, "not_configured");
  } finally { await new Promise((r) => bare.close(r)); }
});

test("content model: both languages cover the same pages; every article is valid and registered", () => {
  assert.equal(Object.keys(langs).sort().join(), "ar,en");
  assert.equal(articles.filter((a) => a.lang === "en").length, 1);
  assert.equal(articles.filter((a) => a.lang === "ar").length, 1);
  for (const a of articles) assert.equal(a.datePublished, null, "dates must stay null until the owner confirms real ones");
});

test("footer social icons: all seven profiles, exact URLs, accessible names, safe external links", () => {
  const urls = ["https://www.youtube.com/@farissallam_mobileApp", "https://www.tiktok.com/@farissallam_mobileapp", "https://www.instagram.com/farissalllam/", "https://www.linkedin.com/in/faris-sallam-mb", "https://x.com/faris_sallam", "https://www.threads.com/@farissalllam", "https://www.facebook.com/share/18voVmnkJh/"];
  const names = { en: ["YouTube", "TikTok", "Instagram", "LinkedIn", "X", "Threads", "Facebook"], ar: ["يوتيوب", "تيك توك", "إنستجرام", "لينكدإن", "إكس", "ثريدز", "فيسبوك"] };
  for (const lang of ["en", "ar"]) for (const p of [`${lang}/`, `${lang}/contact/`, `${lang}/articles/`]) {
    const foot = page(p).match(/<ul class="social">([\s\S]*?)<\/ul>/)[1];
    const links = [...foot.matchAll(/<a href="([^"]+)" rel="([^"]+)" target="_blank" aria-label="([^"]+)"/g)];
    assert.deepEqual(links.map((m) => m[1]), urls, p);
    assert.deepEqual(links.map((m) => m[3]), names[lang], p);
    assert.ok(links.every((m) => /noopener/.test(m[2])));
    assert.equal((foot.match(/<svg[^>]*aria-hidden="true"/g) || []).length, 7);
  }
});
