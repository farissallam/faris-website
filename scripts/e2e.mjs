// End-to-end checks in a real browser (Playwright + the pre-installed Chromium).
// Starts the site against a local mock of the delivery destination, so success AND failure paths run for real.
//   npm run test:e2e        screenshots land in .e2e/
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { root, buildPreview, mockDestination, valid } from "../tests/helpers.mjs";
import { createApp } from "../server/serve.mjs";

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); }
catch { console.error("e2e: Playwright is not installed here (try NODE_PATH=$(npm root -g))."); process.exit(2); }

const out = join(root, ".e2e");
mkdirSync(out, { recursive: true });

buildPreview();
let mode = "ok"; // what the mock destination answers
const dest = await mockDestination(() => (mode === "ok" ? { status: 200, json: { success: true } } : { status: 500, json: { error: "down" } }));
const server = createApp({ env: { WEB3FORMS_ACCESS_KEY: "test-key", WEB3FORMS_ENDPOINT: dest.url } });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
const results = [];
const step = async (name, fn) => { try { await fn(); results.push([true, name]); console.log("  ✓", name); } catch (e) { results.push([false, name]); console.log("  ✗", name, "\n     ", e.message.split("\n").slice(0, 8).join("\n      "), "\n     ", (e.stack.split("\n").find((l) => l.includes("e2e.mjs")) || "").trim()); } };

const VIEWPORTS = { desktop: { width: 1280, height: 800 }, mobile: { width: 390, height: 844 } };
const PAGES = ["/en/", "/ar/", "/en/services/", "/ar/services/", "/en/articles/", "/ar/articles/", "/en/about/", "/ar/about/", "/en/contact/", "/ar/contact/", "/en/articles/mobile-app-marketing-strategy/", "/ar/articles/increase-app-downloads/", "/en/missing/", "/ar/missing/"];

async function newPage(vp, extra = {}) {
  const ctx = await browser.newContext({ viewport: VIEWPORTS[vp], deviceScaleFactor: 1, ...extra });
  const page = await ctx.newPage();
  const problems = [];
  // the deliberate /missing/ pages make the browser log "Failed to load resource: 404" for the document itself
  page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) problems.push("console: " + m.text()); });
  page.on("pageerror", (e) => problems.push("pageerror: " + e.message));
  page.on("requestfailed", (r) => problems.push("requestfailed: " + r.url()));
  return { ctx, page, problems };
}

console.log("Layout, direction, console, overflow (desktop + mobile)");
for (const vp of Object.keys(VIEWPORTS)) {
  const { ctx, page, problems } = await newPage(vp);
  for (const p of PAGES) {
    await step(`${vp} ${p}`, async () => {
      const r = await page.goto(base + p, { waitUntil: "networkidle" });
      const expected = p.includes("missing") ? 404 : 200;
      assert.equal(r.status(), expected, "status");
      const lang = p.startsWith("/ar") ? "ar" : "en";
      assert.equal(await page.evaluate(() => document.documentElement.dir), lang === "ar" ? "rtl" : "ltr");
      assert.equal(await page.evaluate(() => document.documentElement.lang), lang);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow <= 0, `horizontal overflow ${overflow}px`);
      assert.equal(await page.locator("h1").count(), 1, "exactly one h1");
      // fonts actually loaded (Cairo for Arabic, Inter for English)
      const fam = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
      assert.match(fam, lang === "ar" ? /Cairo/ : /Inter/);
      assert.ok(await page.evaluate(() => document.fonts.check(`16px ${getComputedStyle(document.body).fontFamily.split(",")[0]}`)));
      const slug = p.replace(/\//g, "_").replace(/^_|_$/g, "") || "root";
      await page.screenshot({ path: join(out, `${vp}-${slug}.png`), fullPage: true });
    });
  }
  await step(`${vp}: no console errors or failed requests across all pages`, async () => assert.deepEqual(problems, []));
  await ctx.close();
}

console.log("Keyboard and focus");
for (const lang of ["en", "ar"]) {
  await step(`${lang}: tab order = skip link, brand, nav, language switch; focus ring visible`, async () => {
    const { ctx, page } = await newPage("desktop");
    await page.goto(`${base}/${lang}/`);
    const seen = [];
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");
      seen.push(await page.evaluate(() => {
        const el = document.activeElement; const cs = getComputedStyle(el);
        return { text: el.textContent.trim().slice(0, 40), href: el.getAttribute("href"), outline: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0 };
      }));
    }
    assert.equal(seen[0].href, "#main");
    assert.equal(seen[1].href, `/${lang}/`);
    assert.deepEqual(seen.slice(2, 7).map((s) => s.href), ["home", "services", "articles", "about", "contact"].map((k) => `/${lang}/${k === "home" ? "" : k + "/"}`));
    assert.equal(seen[7].href, `/${lang === "en" ? "ar" : "en"}/`);
    assert.ok(seen.every((s) => s.outline), "every focused element shows an outline");
    // skip link moves focus into main content
    await page.goto(`${base}/${lang}/`);
    await page.keyboard.press("Tab"); await page.keyboard.press("Enter");
    assert.equal(await page.evaluate(() => location.hash), "#main");
    await ctx.close();
  });
}

await step("mobile menu: opens, closes with Escape and returns focus; language switch stays visible", async () => {
  const { ctx, page } = await newPage("mobile");
  await page.goto(`${base}/en/`);
  const btn = page.locator(".menu-btn");
  assert.ok(await page.locator(".lang-switch").isVisible());
  assert.equal(await page.locator("#site-nav").isVisible(), false);
  await btn.click();
  assert.equal(await btn.getAttribute("aria-expanded"), "true");
  assert.ok(await page.locator("#site-nav").isVisible());
  await page.keyboard.press("Escape");
  assert.equal(await btn.getAttribute("aria-expanded"), "false");
  assert.equal(await page.evaluate(() => document.activeElement.className), "menu-btn");
  await btn.click(); await page.locator("#site-nav a", { hasText: "Services" }).click();
  await page.waitForURL("**/en/services/");
  await ctx.close();
});

console.log("Language switching");
await step("switch keeps the page where a true equivalent exists", async () => {
  const { ctx, page } = await newPage("desktop");
  await page.goto(`${base}/en/services/`);
  await page.locator(".lang-switch").click(); await page.waitForURL("**/ar/services/");
  await page.locator(".lang-switch").click(); await page.waitForURL("**/en/services/");
  await ctx.close();
});
await step("unpaired articles switch to the other language's articles index (no 404, no fake pairing)", async () => {
  const { ctx, page } = await newPage("desktop");
  await page.goto(`${base}/en/articles/mobile-app-marketing-strategy/`);
  await page.locator(".lang-switch").click(); await page.waitForURL("**/ar/articles/");
  await page.goto(`${base}/ar/articles/increase-app-downloads/`);
  await page.locator(".lang-switch").click(); await page.waitForURL("**/en/articles/");
  await ctx.close();
});
await step("entry page /: English by default, honours ?lang=ar and a remembered choice", async () => {
  let t = await newPage("desktop"); await t.page.goto(base + "/"); await t.page.waitForURL("**/en/"); await t.ctx.close();
  t = await newPage("desktop"); await t.page.goto(base + "/?lang=ar"); await t.page.waitForURL("**/ar/"); await t.ctx.close();
  t = await newPage("desktop"); await t.page.goto(base + "/en/"); await t.page.locator(".lang-switch").click(); await t.page.waitForURL("**/ar/");
  await t.page.goto(base + "/"); await t.page.waitForURL("**/ar/"); await t.ctx.close();
  // no JS: noscript fallback still leads somewhere real
  t = await newPage("desktop", { javaScriptEnabled: false }); await t.page.goto(base + "/", { waitUntil: "load" }); await t.page.waitForURL("**/en/", { timeout: 8000 }); await t.ctx.close();
});

console.log("Contact form");
const fill = async (page, v = valid) => {
  await page.fill("#f-name", v.name); await page.fill("#f-email", v.email); await page.fill("#f-link", v.link);
  await page.check(`input[name=stage][value=${v.stage}]`); await page.fill("#f-message", v.message);
};
for (const lang of ["en", "ar"]) {
  await step(`${lang}: empty submit shows required errors, focuses the first invalid field, sends nothing`, async () => {
    const before = dest.received.length;
    const { ctx, page } = await newPage("desktop");
    let apiCalls = 0; page.on("request", (r) => { if (r.url().endsWith("/api/contact")) apiCalls++; });
    await page.goto(`${base}/${lang}/contact/`);
    await page.click("button[type=submit]");
    assert.equal(await page.locator("[aria-invalid=true]").count(), 3);
    assert.equal(await page.evaluate(() => document.activeElement.id), "f-name");
    assert.ok(await page.locator("#f-name-err").isVisible());
    assert.equal(apiCalls, 0); assert.equal(dest.received.length, before);
    await page.fill("#f-name", "x");
    assert.equal(await page.locator("#f-name-err").isVisible(), false, "error clears as the person types");
    await page.fill("#f-email", "nope"); await page.fill("#f-message", "hi"); await page.click("button[type=submit]");
    assert.equal(await page.evaluate(() => document.activeElement.id), "f-email");
    await page.fill("#f-email", "a@b.co"); await page.fill("#f-link", "not a link"); await page.click("button[type=submit]");
    assert.equal(await page.evaluate(() => document.activeElement.id), "f-link");
    await ctx.close();
  });
}

for (const lang of ["en", "ar"]) {
  await step(`${lang}: failed delivery → failure message, nothing counted, entries kept; retry succeeds → one generate_lead, no personal data`, async () => {
    const { ctx, page } = await newPage("desktop");
    await page.goto(`${base}/${lang}/contact/`);
    await fill(page);
    mode = "fail";
    await page.click("button[type=submit]");
    await page.locator(".status.error").waitFor();
    const msgs = JSON.parse(await page.locator("[data-contact-form]").getAttribute("data-messages"));
    assert.ok((await page.locator("[data-status]").textContent()).startsWith(msgs.failure));
    assert.equal(await page.locator("[data-success]").isVisible(), false);
    assert.equal(await page.locator("#f-name").inputValue(), valid.name, "entries are kept");
    assert.equal(await page.evaluate(() => (window.dataLayer || []).filter((e) => e.event === "generate_lead").length), 0, "no lead on failure");

    mode = "ok";
    const before = dest.received.length;
    await page.click("button[type=submit]");
    await page.locator("[data-success]").waitFor({ state: "visible" });
    assert.equal(await page.locator("[data-success]").textContent(), msgs.success);
    assert.equal(await page.locator("[data-contact-form]").isVisible(), false);
    assert.equal(await page.evaluate(() => document.activeElement.hasAttribute("data-success")), true, "focus moves to the confirmation");
    assert.equal(dest.received.length, before + 1);
    const leads = await page.evaluate(() => (window.dataLayer || []).filter((e) => e.event === "generate_lead"));
    assert.equal(leads.length, 1);
    assert.deepEqual(leads[0], { event: "generate_lead", form_id: "contact", page_language: lang });
    const dl = JSON.stringify(await page.evaluate(() => window.dataLayer));
    for (const pii of [valid.name, valid.email, valid.message, valid.link]) assert.ok(!dl.includes(pii), "dataLayer must not contain " + pii);
    await ctx.close();
  });
}

await step("honeypot: a filled hidden field is never delivered", async () => {
  const { ctx, page } = await newPage("desktop");
  await page.goto(`${base}/en/contact/`);
  const hp = await page.locator("input[name=botcheck]").boundingBox();
  assert.ok(!hp || hp.x + hp.width < 0 || hp.x > page.viewportSize().width, "honeypot sits off-screen");
  assert.equal(await page.locator("input[name=botcheck]").getAttribute("tabindex"), "-1");
  const before = dest.received.length;
  const res = await page.evaluate(async (v) => (await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...v, botcheck: "x" }) })).status, valid);
  assert.equal(res, 200); assert.equal(dest.received.length, before);
  await ctx.close();
});

console.log("Direct browser delivery (Web3Forms key set)");
await step("posts straight to Web3Forms, reports refusals, confirms only on acceptance, drops honeypot hits", async () => {
  const key = "00000000-0000-4000-8000-000000000000", endpoint = "https://forms.invalid/submit";
  const { ctx, page } = await newPage("desktop");
  await page.route("**/en/contact/", async (r) => {
    const res = await r.fetch();
    await r.fulfill({ response: res, body: (await res.text()).replace(" data-contact-form", ` data-contact-form data-web3forms-key="${key}" data-web3forms-endpoint="${endpoint}"`) });
  });
  const sent = []; let accept = false, apiCalls = 0;
  page.on("request", (r) => { if (r.url().endsWith("/api/contact")) apiCalls++; });
  await page.route(endpoint, (r) => {
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
    if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers });
    sent.push(r.request().postDataJSON());
    return r.fulfill({ status: accept ? 200 : 403, headers, json: { success: accept } });
  });
  await page.goto(`${base}/en/contact/`);
  await fill(page); await page.click("button[type=submit]");
  await page.locator(".status.error").waitFor();
  assert.equal(await page.locator("[data-success]").isVisible(), false);
  accept = true; await page.click("button[type=submit]");
  await page.locator("[data-success]").waitFor({ state: "visible" });
  assert.equal(sent.length, 2); assert.equal(apiCalls, 0);
  assert.equal(sent[1].access_key, key); assert.equal(sent[1].replyto, valid.email); assert.equal(sent[1].message, valid.message);

  await page.goto(`${base}/en/contact/`);
  await fill(page); await page.evaluate(() => { document.querySelector("input[name=botcheck]").value = "x"; });
  await page.click("button[type=submit]");
  await page.locator("[data-success]").waitFor({ state: "visible" });
  assert.equal(sent.length, 2, "honeypot hit is not delivered");
  await ctx.close();
});

console.log("Not-configured server");
await step("with no delivery destination the form says it failed (never success) and flags the preview", async () => {
  const bare = createApp({ env: {} });
  await new Promise((r) => bare.listen(0, "127.0.0.1", r));
  const { ctx, page } = await newPage("desktop");
  await page.goto(`http://127.0.0.1:${bare.address().port}/en/contact/`);
  await fill(page); await page.click("button[type=submit]");
  await page.locator(".status.error").waitFor();
  assert.equal(await page.locator("[data-success]").isVisible(), false);
  assert.equal(await page.evaluate(() => (window.dataLayer || []).length), 0);
  await ctx.close(); await new Promise((r) => bare.close(r));
});

await browser.close(); await new Promise((r) => server.close(r)); await dest.close();
const failed = results.filter(([ok]) => !ok);
console.log(`\ne2e: ${results.length - failed.length}/${results.length} passed. Screenshots: ${out}`);
process.exit(failed.length ? 1 : 0);
