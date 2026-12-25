// @ts-check
/**
 * Contact inquiry handler (Web-standard Request → Response, so it runs on Node, Vercel, Cloudflare, Netlify…).
 *
 * Delivery destination, ONE of (server-side env vars; nothing secret ever reaches the browser):
 *   WEB3FORMS_ACCESS_KEY   deliver through Web3Forms (the integration the previous site used)
 *   CONTACT_WEBHOOK_URL    POST the inquiry as JSON to this URL; any 2xx counts as accepted
 * Optional:
 *   SITE_ORIGIN            when set, requests carrying a different Origin header are refused
 *   WEB3FORMS_ENDPOINT     override the Web3Forms URL (tests)
 *
 * Success is only reported when the destination accepts the message. Personal data is never logged.
 */
import { validateInquiry, validateTrackingRequest, CHALLENGES } from "../shared/validate.mjs";

const MAX_BODY = 20_000;
const json = (/** @type {number} */ status, /** @type {object} */ body, /** @type {Record<string,string>} */ headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers } });

/**
 * @param {Request} request
 * @param {Record<string, string|undefined>} env
 * @param {{ fetchImpl?: typeof fetch, timeoutMs?: number }} [opts]
 */
export async function handleContact(request, env, opts = {}) {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const timeoutMs = opts.timeoutMs ?? 10_000;

  if (request.method !== "POST") return json(405, { ok: false, error: "method_not_allowed" }, { Allow: "POST" });

  const origin = request.headers.get("origin");
  if (env.SITE_ORIGIN && origin && origin !== env.SITE_ORIGIN.replace(/\/$/, "")) return json(403, { ok: false, error: "forbidden_origin" });

  if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) return json(415, { ok: false, error: "unsupported_media_type" });

  let text;
  try { text = await request.text(); } catch { return json(400, { ok: false, error: "bad_request" }); }
  if (text.length > MAX_BODY) return json(413, { ok: false, error: "too_large" });

  /** @type {Record<string, unknown>} */
  let raw;
  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    raw = parsed;
  } catch { return json(400, { ok: false, error: "invalid_json" }); }

  // Honeypot: real people never fill it. Answer like a success so bots learn nothing; nothing is delivered.
  if (typeof raw.botcheck === "string" && raw.botcheck.trim() !== "") return json(200, { ok: true });

  const isTracking = raw.form === "tracking-review";
  const v = isTracking ? validateTrackingRequest(raw) : validateInquiry(raw);
  if (!v.ok) return json(400, { ok: false, error: "validation", errors: v.errors });

  const key = env.WEB3FORMS_ACCESS_KEY;
  const hook = env.CONTACT_WEBHOOK_URL;
  if (!key && !hook) return json(503, { ok: false, error: "not_configured" });

  const lang = raw.language === "ar" ? "ar" : "en";
  const value = /** @type {Record<string, any>} */ (v.value);
  const { name, email, link, stage, message } = value;
  // What gets delivered. A tracking-review request carries a few extra optional details and the campaign tags.
  const fields = isTracking
    ? { form: "tracking-review", app_name: value.app || "-", app_or_website: link || "-", analytics_and_ad_tools: value.tools || "-", country: value.country || "-", whatsapp: value.whatsapp || "-", main_challenge: value.challenge ? /** @type {Record<string,string>} */ (CHALLENGES)[value.challenge] : "-", campaign_source: Object.keys(value.source).length ? JSON.stringify(value.source) : "-" }
    : { app_or_website: link || "-", product_stage: stage || "-" };
  const subject = isTracking ? `Free tracking review request: ${name}${value.app ? ` (${value.app})` : ""}` : `New inquiry from the website: ${name}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    let accepted = false;
    if (key) {
      const res = await fetchImpl(env.WEB3FORMS_ENDPOINT || "https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: key,
          subject,
          from_name: "Faris Sallam website",
          replyto: email,
          name, email, message: message || "-",
          ...fields,
          language: lang,
        }),
        signal: ctrl.signal,
      });
      let body = null;
      try { body = await res.json(); } catch {}
      accepted = res.ok && !!body && (body.success === true || body.success === "true");
    } else {
      const res = await fetchImpl(/** @type {string} */ (hook), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isTracking ? { form: "tracking-review", name, email, link, message, challenge: value.challenge, app: value.app, tools: value.tools, country: value.country, whatsapp: value.whatsapp, source: value.source, language: lang, receivedAt: new Date().toISOString() } : { name, email, link, stage, message, language: lang, receivedAt: new Date().toISOString() }),
        signal: ctrl.signal,
      });
      accepted = res.ok;
    }
    return accepted ? json(200, { ok: true }) : json(502, { ok: false, error: "delivery" });
  } catch {
    return json(502, { ok: false, error: "delivery" });
  } finally {
    clearTimeout(timer);
  }
}
