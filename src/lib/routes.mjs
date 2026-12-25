// @ts-check
/** Route table and URL helpers. Every public URL ends with a trailing slash. */

export const LANGS = /** @type {const} */ (["en", "ar"]);
export const PAGE_KEYS = /** @type {const} */ (["home", "services", "articles", "about", "contact", "tracking"]);

/** @type {Record<typeof PAGE_KEYS[number], string>} */
const SLUGS = { home: "", services: "services", articles: "articles", about: "about", contact: "contact", tracking: "mobile-app-tracking" };

/** @param {"en"|"ar"} lang @param {typeof PAGE_KEYS[number]} key */
export const pagePath = (lang, key) => `/${lang}/${SLUGS[key] ? SLUGS[key] + "/" : ""}`;

/** @param {"en"|"ar"} lang @param {string} slug */
export const articlePath = (lang, slug) => `/${lang}/articles/${slug}/`;

/** @param {"en"|"ar"} lang */
export const otherLang = (lang) => (lang === "en" ? "ar" : "en");

/** @param {"en"|"ar"} lang */
export const dirOf = (lang) => (lang === "ar" ? "rtl" : "ltr");

/** Full case-study pages live under the tracking landing page: /en/mobile-app-tracking/<case-id>/ */
export const CASE_IDS = /** @type {const} */ (["ride-hailing-kuwait", "services-marketplace-australia"]);

/** @param {"en"|"ar"} lang @param {string} id */
export const casePath = (lang, id) => `${pagePath(lang, "tracking")}${id}/`;
