// @ts-check
import { esc } from "./html.mjs";

/**
 * @typedef {Object} PageMeta
 * @property {"en"|"ar"} lang
 * @property {string} path                 canonical path, e.g. /en/services/
 * @property {string} title
 * @property {string} description
 * @property {"website"|"article"} ogType
 * @property {{ lang: "en"|"ar", path: string }[]} [alternates]  TRUE equivalents only (include self)
 * @property {string} [canonicalPath]      when a page canonicalises elsewhere (the root entry page)
 * @property {boolean} [noindex]           force noindex (404, entry)
 * @property {object[]} [jsonld]
 */

/**
 * Build the <head> SEO block. In preview builds (no verified production origin) nothing absolute is
 * emitted and every page is noindex,nofollow.
 * @param {PageMeta} m
 * @param {{ isProduction: boolean, origin: string|null, assets: { og: { path: string, width: number, height: number } }, name: Record<string,string> }} cfg
 * @param {{ avatarAlt: string }} ui
 */
export function seoHead(m, cfg, ui) {
  const indexable = cfg.isProduction && !!cfg.origin && !m.noindex;
  const abs = (/** @type {string} */ p) => `${cfg.origin}${p}`;
  const out = [];

  out.push(`<title>${esc(m.title)}</title>`);
  out.push(`<meta name="description" content="${esc(m.description)}">`);
  out.push(indexable ? `<meta name="robots" content="index, follow, max-image-preview:large">` : `<meta name="robots" content="noindex, nofollow">`);

  if (cfg.origin && cfg.isProduction) {
    out.push(`<link rel="canonical" href="${esc(abs(m.canonicalPath ?? m.path))}">`);
    for (const a of m.alternates ?? []) out.push(`<link rel="alternate" hreflang="${a.lang}" href="${esc(abs(a.path))}">`);
  }

  out.push(`<meta property="og:site_name" content="${esc(cfg.name[m.lang])}">`);
  out.push(`<meta property="og:type" content="${m.ogType}">`);
  out.push(`<meta property="og:title" content="${esc(m.title)}">`);
  out.push(`<meta property="og:description" content="${esc(m.description)}">`);
  out.push(`<meta property="og:locale" content="${m.lang === "ar" ? "ar_AR" : "en_US"}">`);
  for (const a of m.alternates ?? []) if (a.lang !== m.lang) out.push(`<meta property="og:locale:alternate" content="${a.lang === "ar" ? "ar_AR" : "en_US"}">`);
  if (cfg.origin && cfg.isProduction) {
    out.push(`<meta property="og:url" content="${esc(abs(m.canonicalPath ?? m.path))}">`);
    out.push(`<meta property="og:image" content="${esc(abs(cfg.assets.og.path))}">`);
    out.push(`<meta property="og:image:width" content="${cfg.assets.og.width}">`);
    out.push(`<meta property="og:image:height" content="${cfg.assets.og.height}">`);
    out.push(`<meta property="og:image:alt" content="${esc(ui.avatarAlt)}">`);
    out.push(`<meta name="twitter:image" content="${esc(abs(cfg.assets.og.path))}">`);
  }
  out.push(`<meta name="twitter:card" content="${cfg.origin && cfg.isProduction ? "summary_large_image" : "summary"}">`);
  out.push(`<meta name="twitter:title" content="${esc(m.title)}">`);
  out.push(`<meta name="twitter:description" content="${esc(m.description)}">`);

  if (cfg.origin && cfg.isProduction) {
    for (const j of m.jsonld ?? []) out.push(`<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`);
  }
  return out.join("\n");
}

/** @param {string} origin @param {{ path: string, alternates?: { lang: string, path: string }[] }[]} entries */
export function sitemapXml(origin, entries) {
  const rows = entries
    .map((e) => {
      const alts = (e.alternates ?? [])
        .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.lang}" href="${esc(origin + a.path)}"/>`)
        .join("\n");
      return `  <url>\n    <loc>${esc(origin + e.path)}</loc>${alts ? "\n" + alts : ""}\n  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows}\n</urlset>\n`;
}

/** @param {{ isProduction: boolean, origin: string|null }} cfg */
export function robotsTxt(cfg) {
  if (cfg.isProduction && cfg.origin) {
    return `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${cfg.origin}/sitemap.xml\n`;
  }
  return `# Preview build: not for search engines.\nUser-agent: *\nDisallow: /\n`;
}
