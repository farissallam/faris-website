// @ts-check
import { esc } from "./html.mjs";
import { pagePath, dirOf, otherLang } from "./routes.mjs";
import { seoHead } from "./seo.mjs";

const NAV_KEYS = /** @type {const} */ (["home", "services", "articles", "about", "contact"]);

/**
 * @typedef {Object} Ctx
 * @property {typeof import("../../site.config.mjs").config} config
 * @property {Record<"en"|"ar", import("../../content/schema.mjs").LangContent>} langs
 * @property {import("../../content/schema.mjs").Article[]} articles
 * @property {Record<string,string>} versions   asset URL -> cache-busting hash
 * @property {number} year
 */

/**
 * @typedef {Object} Page
 * @property {"en"|"ar"} lang
 * @property {string} path
 * @property {string} title
 * @property {string} description
 * @property {"website"|"article"} [ogType]
 * @property {{ lang: "en"|"ar", path: string }[]} [alternates]
 * @property {string} [canonicalPath]
 * @property {boolean} [noindex]
 * @property {object[]} [jsonld]
 * @property {string} [switchHref]      where the language switch points (defaults to the true equivalent)
 * @property {typeof NAV_KEYS[number]} [navCurrent]
 * @property {{ href: string, label: string, loc: string }} [headerCta]   replaces the generic Contact button in the menu (landing pages)
 * @property {string} [afterBody]       markup placed after the footer (sticky bar, dialogs)
 * @property {boolean} [exactCurrent]   mark the nav item aria-current="page" (vs "true" for a section)
 * @property {boolean} [preloadAvatar]
 * @property {string} body
 * @property {string} [headExtra]
 * @property {string} [bodyClass]
 * @property {string} [themeColor] browser UI colour (defaults to the site navy)
 * @property {"site"|"entry"} [kind]
 */

const asset = (/** @type {Ctx} */ ctx, /** @type {string} */ url) => (ctx.versions[url] ? `${url}?v=${ctx.versions[url]}` : url);

/** @param {Ctx} ctx @param {Page} page */
export function renderDocument(ctx, page) {
  const { config } = ctx;
  const lang = page.lang;
  const c = ctx.langs[lang];
  const ui = c.ui;

  const fontPreload =
    lang === "ar"
      ? `<link rel="preload" href="/assets/fonts/cairo-arabic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>`
      : `<link rel="preload" href="/assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>`;

  const avatarPreload = page.preloadAvatar
    ? `<link rel="preload" as="image" type="image/webp" href="${config.assets.avatar.w1254}" imagesrcset="${config.assets.avatar.w640} 640w, ${config.assets.avatar.w1254} 1254w" imagesizes="(min-width: 900px) 460px, 86vw" fetchpriority="high">`
    : "";

  const gtm = config.isProduction && config.gtmId ? gtmHead(config.gtmId) : "";
  const gtmNoscript =
    config.isProduction && config.gtmId
      ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${esc(config.gtmId)}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
      : "";

  const seo = seoHead(
    {
      lang,
      path: page.path,
      title: page.title,
      description: page.description,
      ogType: page.ogType ?? "website",
      alternates: page.alternates,
      canonicalPath: page.canonicalPath,
      noindex: page.noindex,
      jsonld: page.jsonld,
    },
    config,
    ui,
  );

  const header = page.kind === "entry" ? "" : renderHeader(ctx, page);
  const footer = page.kind === "entry" ? "" : renderFooter(ctx, page);

  return `<!doctype html>
<html lang="${lang}" dir="${dirOf(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${seo}
<meta name="theme-color" content="${page.themeColor ?? "#091A3E"}">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/favicon-192.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
${fontPreload}
${avatarPreload}
<link rel="stylesheet" href="${asset(ctx, "/assets/css/site.css")}">
${page.headExtra ?? ""}
${gtm}
</head>
<body class="${page.bodyClass ?? ""}">
${gtmNoscript}
${page.kind === "entry" ? "" : `<a class="skip" href="#main">${esc(ui.skip)}</a>`}
${header}
${page.body}
${footer}
${page.afterBody ?? ""}
${page.kind === "entry" ? "" : `<script type="module" src="${asset(ctx, "/assets/js/site.js")}"></script>`}
</body>
</html>
`;
}

/** @param {string} id */
function gtmHead(id) {
  return `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${esc(id)}');</script>`;
}

/** @param {Ctx} ctx @param {Page} page */
function renderHeader(ctx, page) {
  const lang = page.lang;
  const ui = ctx.langs[lang].ui;
  const other = otherLang(lang);
  const switchHref = page.switchHref ?? pagePath(other, "home");
  const brandName = ctx.config.name[lang];

  const items = NAV_KEYS.map((k) => {
    const current = page.navCurrent === k ? (page.exactCurrent ? ' aria-current="page"' : ' aria-current="true"') : "";
    if (k === "contact" && page.headerCta) return `<li><a class="nav-cta" href="${esc(page.headerCta.href)}" data-cta="${esc(page.headerCta.loc)}">${esc(page.headerCta.label)}</a></li>`;
    const cls = k === "contact" ? ' class="nav-cta"' : "";
    return `<li><a href="${pagePath(lang, k)}"${cls}${current}>${esc(ui.nav[k])}</a></li>`;
  }).join("\n        ");

  return `<header class="site-header">
  <div class="wrap bar">
    <a class="brand" href="${pagePath(lang, "home")}">${esc(brandName)}</a>
    <nav class="site-nav" id="site-nav" aria-label="${esc(ui.mainNav)}">
      <ul>
        ${items}
      </ul>
    </nav>
    <a class="lang-switch" href="${switchHref}" hreflang="${other}" lang="${other}" data-lang-switch="${other}" aria-label="${esc(ui.switchName)}">${esc(ui.switchLabel)}</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav"><span class="menu-icon" aria-hidden="true"></span><span>${esc(ui.menu)}</span></button>
  </div>
</header>`;
}

/** @param {Ctx} ctx @param {Page} page */
function renderFooter(ctx, page) {
  const lang = page.lang;
  const ui = ctx.langs[lang].ui;
  const other = otherLang(lang);
  const switchHref = page.switchHref ?? pagePath(other, "home");
  const links = /** @type {const} */ (["about", "services", "tracking", "articles", "contact"])
    .map((k) => `<li><a href="${pagePath(lang, k)}">${esc(k === "tracking" ? ctx.langs[lang].pages.tracking.footerLabel : ui.nav[k])}</a></li>`)
    .join("\n        ");
  const social = ctx.config.socials
    .map(
      (s) =>
        `<li><a href="${esc(s.url)}" rel="me noopener" target="_blank" aria-label="${esc(s.name[lang])}" title="${esc(s.name[lang])}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="${s.path}"/></svg></a></li>`,
    )
    .join("\n        ");
  return `<footer class="site-footer">
  <div class="wrap foot">
    <p class="foot-tag">${esc(ui.footerTagline)}</p>
    <nav aria-label="${esc(ui.footerNav)}">
      <ul class="foot-links">
        ${links}
        <li><a href="${switchHref}" hreflang="${other}" lang="${other}" data-lang-switch="${other}" aria-label="${esc(ui.switchName)}">${esc(ui.switchLabel)}</a></li>
      </ul>
    </nav>
    <nav aria-label="${esc(ui.socialNav)}">
      <ul class="social">
        ${social}
      </ul>
    </nav>
    <p class="copy">© <span data-year>${ctx.year}</span> ${esc(ui.copyrightName)}</p>
  </div>
</footer>`;
}
