// @ts-check
/**
 * Build-output checks. Builds a preview AND a production variant (with a placeholder origin used only for this
 * check) into temp dirs and verifies SEO, link and content invariants. Exit code != 0 on any failure.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync, readdirSync, statSync, rmSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PLACEHOLDER = "https://check.invalid";
let failures = 0;
const ok = (/** @type {boolean} */ cond, /** @type {string} */ msg) => { if (!cond) { failures++; console.error("  ✗ " + msg); } };

/** @param {Record<string,string>} env */
function build(env) {
  // Build in place (the build writes to dist/), then copy aside.
  execFileSync(process.execPath, ["scripts/build.mjs"], { cwd: root, env: { ...process.env, SITE_ENV: "", SITE_ORIGIN: "", ...env }, stdio: "pipe" });
  const out = mkdtempSync(join(tmpdir(), "fs-check-"));
  cpSync(join(root, "dist"), out, { recursive: true });
  return out;
}

/** @param {string} dir @returns {string[]} */
function htmlFiles(dir, base = dir) {
  /** @type {string[]} */ const res = [];
  for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) res.push(...htmlFiles(p, base)); else if (n.endsWith(".html")) res.push(p.slice(base.length)); }
  return res;
}
const get = (/** @type {string} */ html, /** @type {RegExp} */ re) => html.match(re)?.[1];
const countOf = (/** @type {string} */ html, /** @type {RegExp} */ re) => (html.match(re) || []).length;

/** URL path → file in dist (trailing slash → index.html) */
function resolve(dist, href) {
  const clean = href.split("#")[0].split("?")[0];
  if (!clean) return true;
  const p = clean.endsWith("/") ? clean + "index.html" : clean;
  return existsSync(join(dist, p));
}

/* ------------------------------------------------------------- preview */
console.log("Preview build");
const prev = build({});
for (const f of htmlFiles(prev)) {
  const html = readFileSync(join(prev, f), "utf8");
  ok(/<meta name="robots" content="noindex, nofollow">/.test(html), `${f}: preview page must be noindex,nofollow`);
  ok(!/rel="canonical"/.test(html), `${f}: preview must not emit canonical`);
  ok(!/hreflang="(en|ar)"\s+href="http/.test(html) && !/rel="alternate" hreflang/.test(html), `${f}: preview must not emit hreflang`);
  ok(!/googletagmanager/.test(html), `${f}: preview must not load analytics`);
  ok(!/application\/ld\+json/.test(html), `${f}: preview must not emit structured data (needs an absolute origin)`);
}
ok(/Disallow: \//.test(readFileSync(join(prev, "robots.txt"), "utf8")), "preview robots.txt must disallow all");
ok(!existsSync(join(prev, "sitemap.xml")), "preview must not publish a sitemap");

/* ---------------------------------------------------------- production */
console.log("Production build (placeholder origin)");
const dist = build({ SITE_ENV: "production", SITE_ORIGIN: PLACEHOLDER });
const files = htmlFiles(dist);
const titles = new Map(), descs = new Map();

const PAIRED = ["", "services/", "articles/", "about/", "contact/", "mobile-app-tracking/", "mobile-app-tracking/ride-hailing-kuwait/", "mobile-app-tracking/services-marketplace-australia/"];
const ARTICLES = [["en", "mobile-app-marketing-strategy"], ["ar", "increase-app-downloads"]];
const publicPages = [
  ...PAIRED.flatMap((p) => ["en", "ar"].map((l) => `/${l}/${p}index.html`)),
  ...ARTICLES.map(([l, s]) => `/${l}/articles/${s}/index.html`),
];
for (const p of publicPages) ok(files.includes(p), `missing public page ${p}`);

for (const f of files) {
  const html = readFileSync(join(dist, f), "utf8");
  const isPublic = publicPages.includes(f);
  const lang = get(html, /<html lang="(\w+)" dir/) ?? "?";
  const dir = get(html, /<html lang="\w+" dir="(\w+)"/);
  ok(dir === (lang === "ar" ? "rtl" : "ltr"), `${f}: dir ${dir} does not match lang ${lang}`);

  if (f === "/index.html") {
    ok(get(html, /<link rel="canonical" href="([^"]+)"/) === `${PLACEHOLDER}/en/`, "/: entry page must canonicalise to /en/");
    ok(/location\.replace/.test(html) && /http-equiv="refresh" content="0;url=\/en\/"/.test(html), "/: entry page needs JS + no-JS redirect to the language home");
    continue;
  }
  if (/\/404\.html$/.test(f)) { ok(/content="noindex, nofollow"/.test(html), `${f}: 404 must be noindex`); continue; }
  if (!isPublic) continue;

  const title = get(html, /<title>([^<]+)<\/title>/);
  const desc = get(html, /<meta name="description" content="([^"]+)"/);
  ok(!!title && !!desc, `${f}: needs title and description`);
  ok(!titles.has(title), `${f}: duplicate title with ${titles.get(title)}`); titles.set(title, f);
  ok(!descs.has(desc), `${f}: duplicate description with ${descs.get(desc)}`); descs.set(desc, f);
  ok(countOf(html, /<h1[\s>]/g) === 1, `${f}: exactly one h1 required`);
  ok(/content="index, follow/.test(html), `${f}: production page must be indexable`);

  const canonical = get(html, /<link rel="canonical" href="([^"]+)"/);
  const expected = PLACEHOLDER + f.replace(/index\.html$/, "");
  ok(canonical === expected, `${f}: canonical ${canonical} != ${expected}`);
  ok(get(html, /<meta property="og:url" content="([^"]+)"/) === expected, `${f}: og:url mismatch`);
  ok(/<meta property="og:image" content="https:\/\/check\.invalid\//.test(html), `${f}: og:image must be absolute`);

  // hreflang: only true equivalents, reciprocal, self-referencing, no x-default without a real fallback
  const alts = [...html.matchAll(/<link rel="alternate" hreflang="([\w-]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]);
  const isArticle = /\/articles\/[^/]+\/index\.html$/.test(f);
  if (isArticle) ok(alts.length === 0, `${f}: article has no equivalent post; it must not emit hreflang`);
  else {
    const langs = alts.map((a) => a[0]).sort().join(",");
    ok(langs === "ar,en", `${f}: expected hreflang ar+en, got ${langs}`);
    ok(!alts.some((a) => a[0] === "x-default"), `${f}: no genuine fallback, so no x-default`);
    ok(alts.some((a) => a[1] === expected), `${f}: hreflang must include self`);
    const other = lang === "en" ? "ar" : "en";
    const otherFile = f.replace(`/${lang}/`, `/${other}/`);
    const oh = readFileSync(join(dist, otherFile), "utf8");
    ok(oh.includes(`hreflang="${lang}" href="${expected}"`), `${f}: ${otherFile} does not point back (not reciprocal)`);
  }

  // language switch target exists and is the true equivalent (or the other index for unpaired posts)
  const sw = get(html, /<a class="lang-switch" href="([^"]+)"/);
  ok(!!sw && resolve(dist, /** @type {string} */ (sw)), `${f}: language switch target ${sw} missing`);
  const wantSwitch = isArticle ? `/${lang === "en" ? "ar" : "en"}/articles/` : f.replace(`/${lang}/`, `/${lang === "en" ? "ar" : "en"}/`).replace(/index\.html$/, "");
  ok(sw === wantSwitch, `${f}: switch is ${sw}, expected ${wantSwitch}`);

  // structured data parses and matches visible content
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      if (j["@type"] === "Article") {
        const h1 = get(html, /<h1[^>]*>([^<]+)<\/h1>/)?.replace(/&amp;/g, "&");
        ok(j.headline === h1, `${f}: Article.headline must equal the visible H1`);
        ok(!("datePublished" in j), `${f}: no real publication date is known, so none may be emitted`);
      }
    } catch (e) { ok(false, `${f}: invalid JSON-LD (${/** @type {Error} */ (e).message})`); }
  }
  ok(!/<time /.test(html), `${f}: no real date known; must not render a date`);
}

// every internal href/src resolves
for (const f of files) {
  const html = readFileSync(join(dist, f), "utf8");
  for (const m of html.matchAll(/(?:href|src)="(\/[^"#]*)(?:#[^"]*)?"/g)) {
    const url = m[1].split("?")[0];
    if (url.startsWith("//")) continue;
    ok(resolve(dist, url), `${f}: broken internal link ${m[1]}`);
  }
  // in-page and cross-page anchors
  for (const m of html.matchAll(/href="(\/[^"#]*)#([^"]+)"/g)) {
    const target = readFileSync(join(dist, m[1].endsWith("/") ? m[1] + "index.html" : m[1]), "utf8");
    ok(target.includes(`id="${m[2]}"`), `${f}: anchor ${m[1]}#${m[2]} has no target`);
  }
  for (const m of html.matchAll(/href="#([^"]+)"/g)) if (m[1] !== "main") ok(html.includes(`id="${m[1]}"`), `${f}: in-page anchor #${m[1]} has no target`);
}

// sitemap / robots
const sm = readFileSync(join(dist, "sitemap.xml"), "utf8");
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
ok(locs.length === publicPages.length, `sitemap has ${locs.length} URLs, expected ${publicPages.length}`);
for (const p of publicPages) ok(locs.includes(PLACEHOLDER + p.replace(/index\.html$/, "")), `sitemap missing ${p}`);
ok(!locs.some((l) => /404|\/api\//.test(l)) && !locs.includes(PLACEHOLDER + "/"), "sitemap must list canonical public pages only");
const robots = readFileSync(join(dist, "robots.txt"), "utf8");
ok(robots.includes(`Sitemap: ${PLACEHOLDER}/sitemap.xml`) && /Allow: \//.test(robots) && !/Disallow: \/\s*$/m.test(robots), "production robots.txt must allow crawling and reference the sitemap");

// production refuses to build without an origin
try {
  execFileSync(process.execPath, ["scripts/build.mjs"], { cwd: root, env: { ...process.env, SITE_ENV: "production", SITE_ORIGIN: "" }, stdio: "pipe" });
  ok(false, "SITE_ENV=production without SITE_ORIGIN must fail the build");
} catch { /* expected */ }

rmSync(prev, { recursive: true, force: true }); rmSync(dist, { recursive: true, force: true });
// leave a normal preview build in dist/ for convenience
execFileSync(process.execPath, ["scripts/build.mjs"], { cwd: root, env: { ...process.env, SITE_ENV: "", SITE_ORIGIN: "" }, stdio: "pipe" });

console.log(failures ? `check: ${failures} failure(s)` : "check: all invariants hold");
process.exit(failures ? 1 : 0);
