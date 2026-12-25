// @ts-check
import { socials } from "./site.social.mjs";
/**
 * Site-level configuration. Everything environment-specific comes from env vars so the
 * same repo builds a safe preview or a production site.
 *
 *   SITE_ENV      "production" | anything else (default: preview)
 *   SITE_ORIGIN   https origin of the live site, e.g. https://www.example.com  (required for production)
 *   GTM_ID        Google Tag Manager container (production only; default: the container already used by this project)
 *
 * Contact form (one is required for the form to work):
 *   WEB3FORMS_ACCESS_KEY   public form key, read at BUILD time: the browser posts straight to Web3Forms
 *                          (their free plan refuses server-side calls). Redeploy after changing it.
 *   CONTACT_WEBHOOK_URL    server-side alternative through /api/contact, see server/contact.mjs
 */

const env = process.env;

/** @param {string|undefined} v */
function cleanOrigin(v) {
  if (!v) return null;
  let u;
  try { u = new URL(v.trim()); } catch { throw new Error(`SITE_ORIGIN is not a valid URL: ${v}`); }
  if (u.protocol !== "https:") throw new Error("SITE_ORIGIN must be an https:// origin");
  if (u.pathname !== "/" || u.search || u.hash) throw new Error("SITE_ORIGIN must be an origin only (no path, query or hash)");
  return u.origin;
}

/**
 * The Web3Forms key is published in the contact page, so only a value shaped like one (a UUID) is accepted.
 * Anything else, such as a secret pasted by mistake, is never written to the site.
 * @param {string|undefined} v
 */
function publicFormKey(v) {
  const key = (v || "").trim();
  if (!key) return "";
  if (/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(key)) return key;
  console.warn("WEB3FORMS_ACCESS_KEY is not a Web3Forms access key (expected a UUID). It was not published; the form uses /api/contact.");
  return "";
}

const isProduction = env.SITE_ENV === "production";
const origin = cleanOrigin(env.SITE_ORIGIN);
if (isProduction && !origin) {
  throw new Error("SITE_ENV=production requires a verified SITE_ORIGIN (https://…). Refusing to build an indexable site without it.");
}

export const config = {
  /** Indexable production build. Preview builds are noindex everywhere. */
  isProduction,
  /** https origin or null. Absolute URLs (canonical, hreflang, sitemap, OG, JSON-LD) need it. */
  origin,
  name: { en: "Faris Sallam", ar: "فارس سلام" },
  jobTitle: { en: "Independent mobile app growth consultant", ar: "مستشار مستقل لنمو وتسويق تطبيقات الجوال" },
  /** Existing GTM container from the previous site. Emitted only in production builds. */
  gtmId: env.GTM_ID === undefined ? "GTM-57KBQXFK" : env.GTM_ID,
  /** Verified profiles/contacts already published by the previous site. */
  socials,
  social: { linkedin: socials.find((x) => x.key === "linkedin").url },
  whatsapp: { number: "201092849400", display: "+20 109 284 9400" },
  /** A verified scheduling link. Leave empty: no scheduling integration exists in the project yet. */
  bookingUrl: env.BOOKING_URL || "",
  /** Where the browser posts the contact form. */
  contactEndpoint: "/api/contact",
  /** When a key is set, the browser posts to Web3Forms instead of contactEndpoint. */
  web3forms: { key: publicFormKey(env.WEB3FORMS_ACCESS_KEY), endpoint: env.WEB3FORMS_ENDPOINT || "https://api.web3forms.com/submit" },
  assets: {
    avatar: { w640: "/assets/faris-sallam-avatar-640.webp", w1254: "/assets/faris-sallam-avatar-1254.webp", size: 1254 },
    og: { path: "/assets/og-faris-sallam.jpg", width: 1200, height: 630 },
  },
};
