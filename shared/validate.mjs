// @ts-check
/**
 * Validation shared by the browser (copied to /assets/js/validate.js at build time) and the server.
 * One source of truth so the client and server can never disagree.
 */

export const LIMITS = { name: 120, email: 254, link: 500, message: 5000, app: 120, tools: 300, country: 80, phone: 30, source: 100 };
export const STAGES = ["pre-launch", "live", "scaling", "other"];

/** @param {unknown} v */
const str = (v) => (typeof v === "string" ? v.trim() : "");

/** @param {string} v */
export function isEmail(v) {
  return v.length <= LIMITS.email && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

/**
 * Accepts "https://x.com/app" and "x.com/app" (a scheme is added). Only http(s) with a dotted host.
 * @param {string} v
 * @returns {string|null} normalised URL or null
 */
export function normaliseLink(v) {
  if (!v || v.length > LIMITS.link || /\s/.test(v)) return null;
  const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(v) ? v : `https://${v}`;
  let u;
  try { u = new URL(candidate); } catch { return null; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (!u.hostname.includes(".") || u.hostname.startsWith(".") || u.hostname.endsWith(".")) return null;
  return u.href;
}

/**
 * @param {Record<string, unknown>} raw
 * @returns {{ ok: true, value: {name:string,email:string,link:string,stage:string,message:string} } | { ok: false, errors: Record<string,"required"|"email"|"link"|"too_long"> }}
 */
export function validateInquiry(raw) {
  /** @type {Record<string,"required"|"email"|"link"|"too_long">} */
  const errors = {};
  const name = str(raw.name), email = str(raw.email), link = str(raw.link), stage = str(raw.stage), message = str(raw.message);

  if (!name) errors.name = "required"; else if (name.length > LIMITS.name) errors.name = "too_long";
  if (!email) errors.email = "required"; else if (!isEmail(email)) errors.email = "email";
  if (!message) errors.message = "required"; else if (message.length > LIMITS.message) errors.message = "too_long";
  let normalised = "";
  if (link) { const n = normaliseLink(link); if (!n) errors.link = "link"; else normalised = n; }
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { name, email, link: normalised, stage: STAGES.includes(stage) ? stage : "", message } };
}

/** Campaign tags we keep alongside a tracking-review request (they carry no personal data). */
export const SOURCE_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "referrer", "landing_path"];

/** @param {string} v */
export const isPhone = (v) => /^\+?[0-9][0-9 ()\-]{5,}$/.test(v) && v.replace(/\D/g, "").length >= 7 && v.replace(/\D/g, "").length <= 15;

/** Values of the optional "main tracking challenge" select. Labels are English so the inbox reads the same whatever the page language. */
export const CHALLENGES = {
  purchases_mismatch: "Purchases don't match our backend",
  attribution: "Attribution seems inaccurate",
  revenue: "Revenue tracking issues",
  subscriptions: "Subscription tracking issues",
  broke_after_update: "Tracking stopped working after an update",
  from_scratch: "Setting up tracking from scratch",
  not_sure: "Not sure, I need a general review",
  other: "Other",
};

/**
 * The "free tracking review" request: first name, app/website link and email are required. Everything else is optional,
 * including the main challenge and any extra details. An optional field that is filled in must still be valid.
 * (The general contact form keeps its own rules in validateInquiry.)
 * @param {Record<string, unknown>} raw
 * @returns {{ ok: true, value: {name:string,email:string,link:string,challenge:string,message:string,app:string,tools:string,country:string,whatsapp:string,source:Record<string,string>} } | { ok: false, errors: Record<string,"required"|"email"|"link"|"phone"|"too_long"|"choice"> }}
 */
export function validateTrackingRequest(raw) {
  /** @type {Record<string,"required"|"email"|"link"|"phone"|"too_long"|"choice">} */
  const errors = {};
  const name = str(raw.name), email = str(raw.email), link = str(raw.link), challenge = str(raw.challenge), message = str(raw.message);
  const app = str(raw.app), tools = str(raw.tools), country = str(raw.country), whatsapp = str(raw.whatsapp);

  if (!name) errors.name = "required"; else if (name.length > LIMITS.name) errors.name = "too_long";
  if (!email) errors.email = "required"; else if (!isEmail(email)) errors.email = "email";
  let normalised = "";
  if (!link) errors.link = "required"; else { const n = normaliseLink(link); if (!n) errors.link = "link"; else normalised = n; }
  if (challenge && !(challenge in CHALLENGES)) errors.challenge = "choice";
  if (message.length > LIMITS.message) errors.message = "too_long";
  if (app.length > LIMITS.app) errors.app = "too_long";
  if (tools.length > LIMITS.tools) errors.tools = "too_long";
  if (country.length > LIMITS.country) errors.country = "too_long";
  if (whatsapp && !isPhone(whatsapp)) errors.whatsapp = "phone";
  if (Object.keys(errors).length) return { ok: false, errors };

  /** @type {Record<string,string>} */
  const source = {};
  const src = raw.source && typeof raw.source === "object" && !Array.isArray(raw.source) ? /** @type {Record<string, unknown>} */ (raw.source) : {};
  for (const k of SOURCE_KEYS) { const v = str(src[k]); if (v) source[k] = v.slice(0, LIMITS.source); }
  return { ok: true, value: { name, email, link: normalised, challenge, message, app, tools, country, whatsapp, source } };
}
