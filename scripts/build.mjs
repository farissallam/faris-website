// @ts-check
/**
 * Static build:  node scripts/build.mjs   →  dist/
 *
 *   SITE_ENV=production SITE_ORIGIN=https://example.com node scripts/build.mjs   (indexable)
 *   node scripts/build.mjs                                                       (preview: noindex everywhere)
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { config } from "../site.config.mjs";
import { langs, articles } from "../content/index.mjs";
import { buildAllPages } from "../src/lib/pages.mjs";
import { renderDocument } from "../src/lib/layout.mjs";
import { sitemapXml, robotsTxt } from "../src/lib/seo.mjs";
import { pagePath, articlePath, PAGE_KEYS, CASE_IDS, casePath } from "../src/lib/routes.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

const hash = (/** @type {string|Buffer} */ buf) => createHash("sha256").update(buf).digest("hex").slice(0, 10);

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

// 1. static assets (portrait, favicons, fonts)
cpSync(join(root, "public"), dist, { recursive: true });

// 2. client code. validate.js is the same file the server imports.
const copy = (/** @type {string} */ from, /** @type {string} */ to) => {
  mkdirSync(dirname(join(dist, to)), { recursive: true });
  cpSync(join(root, from), join(dist, to));
  return readFileSync(join(dist, to));
};
const css = copy("src/client/styles.css", "assets/css/site.css");
const js = copy("src/client/site.js", "assets/js/site.js");
const val = copy("shared/validate.mjs", "assets/js/validate.js");

const versions = {
  "/assets/css/site.css": hash(css),
  "/assets/js/site.js": hash(Buffer.concat([js, val])),
};

// 3. pages
const ctx = { config, langs, articles, versions, year: new Date().getFullYear() };
const pages = buildAllPages(ctx);
for (const { page, file } of pages) {
  const target = join(dist, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, renderDocument(ctx, page));
}

// 4. robots + sitemap
writeFileSync(join(dist, "robots.txt"), robotsTxt(config));
if (config.isProduction && config.origin) {
  /** @type {{ path: string, alternates?: { lang: string, path: string }[] }[]} */
  const entries = [];
  for (const key of PAGE_KEYS) {
    entries.push({
      path: pagePath("en", key),
      alternates: [
        { lang: "en", path: pagePath("en", key) },
        { lang: "ar", path: pagePath("ar", key) },
      ],
    });
    entries.push({
      path: pagePath("ar", key),
      alternates: [
        { lang: "en", path: pagePath("en", key) },
        { lang: "ar", path: pagePath("ar", key) },
      ],
    });
  }
  // Full case studies sit under the tracking landing page and exist in both languages.
  for (const id of CASE_IDS) for (const l of /** @type {const} */ (["en", "ar"])) entries.push({ path: casePath(l, id), alternates: [{ lang: "en", path: casePath("en", id) }, { lang: "ar", path: casePath("ar", id) }] });
  // Articles have no equivalent in the other language: no alternates.
  for (const a of articles) entries.push({ path: articlePath(a.lang, a.slug) });
  writeFileSync(join(dist, "sitemap.xml"), sitemapXml(config.origin, entries));
}

// 5. build info for the preview server (dotfile: never served)
writeFileSync(join(dist, ".build-meta.json"), JSON.stringify({ isProduction: config.isProduction, origin: config.origin, builtAt: new Date().toISOString() }));

console.log(
  `Built ${pages.length} pages → dist/  [${config.isProduction ? "PRODUCTION " + config.origin : "PREVIEW (noindex)"}]` +
    (existsSync(join(dist, "sitemap.xml")) ? "  + sitemap.xml" : ""),
);
