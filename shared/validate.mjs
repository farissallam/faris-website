// @ts-check
/**
 * Validation shared by the browser (copied to /assets/js/validate.js at build time) and the server.
 * One source of truth so the client and server can never disagree.
 */

export const LIMITS = { name: 120, email: 254, link: 500, message: 5000 };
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
