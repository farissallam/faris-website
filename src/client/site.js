// Progressive enhancement only: the pages read fine without this file.
import { validateInquiry, validateTrackingRequest, SOURCE_KEYS } from "./validate.js";

const root = document.documentElement;
root.classList.add("js");

/* Mobile menu */
const btn = document.querySelector(".menu-btn");
const nav = document.getElementById("site-nav");
if (btn && nav) {
  const set = (open) => { nav.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { set(false); btn.focus(); } });
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
}

/* Remember an explicit language choice (same key the previous site used) */
document.querySelectorAll("[data-lang-switch]").forEach((a) => {
  a.addEventListener("click", () => { try { localStorage.setItem("fs-lang", a.dataset.langSwitch); } catch {} });
});

/* Keep the copyright year current without a rebuild */
document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });

/* Analytics: events go to GTM's dataLayer when a container is present. Payloads never contain personal data. */
const track = (event, params = {}) => { (window.dataLayer = window.dataLayer || []).push({ event, ...params }); };

document.querySelectorAll("[data-booking]").forEach((a) => a.addEventListener("click", () => track("booking_click", { link_location: "contact" })));

/* Campaign source: kept for this browser session so the request can say which message/link brought the visitor.
   Only UTM tags, the referring host and the landing path are stored: no personal data. */
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
function captureSource() {
  try {
    const params = new URLSearchParams(location.search);
    const fresh = {};
    for (const k of UTM) { const v = params.get(k); if (v) fresh[k] = v.slice(0, 100); }
    let stored = null;
    try { stored = JSON.parse(sessionStorage.getItem("fs-src") || "null"); } catch {}
    if (Object.keys(fresh).length) { stored = { ...fresh, landing_path: location.pathname }; }
    else if (!stored) {
      let host = ""; try { host = document.referrer ? new URL(document.referrer).hostname : ""; } catch {}
      stored = { ...(host && host !== location.hostname ? { referrer: host } : {}), landing_path: location.pathname };
    }
    try { sessionStorage.setItem("fs-src", JSON.stringify(stored)); } catch {}
    return stored;
  } catch { return {}; }
}
const source = captureSource();

/* Landing-page measurement (only on pages that declare a page type). */
const pageMain = document.querySelector("main[data-page-type]");
const pageCtx = () => pageMain ? {
  page_type: pageMain.dataset.pageType,
  service_name: pageMain.dataset.service,
  page_language: pageMain.dataset.lang,
  ...Object.fromEntries(UTM.filter((k) => source[k]).map((k) => [k, source[k]])),
} : {};
if (pageMain) {
  track("landing_view", { ...pageCtx(), lead_source: source.utm_source || source.referrer || "direct" });
  document.querySelectorAll("[data-cta]").forEach((a) => a.addEventListener("click", () => track("cta_click", { ...pageCtx(), cta_location: a.dataset.cta, cta_text: a.textContent.trim() })));
  document.querySelectorAll("[data-whatsapp]").forEach((a) => a.addEventListener("click", () => track("whatsapp_click", { ...pageCtx(), cta_location: a.dataset.whatsapp, conversion_type: "whatsapp" })));
  document.querySelectorAll("[data-evidence]").forEach((a) => a.addEventListener("click", () => track("evidence_interaction", { ...pageCtx(), case_study_name: a.dataset.caseName, evidence_id: a.dataset.evidence })));
  if ("IntersectionObserver" in window) {
    const seen = new Set();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const name = e.target.dataset.caseStudy;
        if (e.isIntersecting && !seen.has(name)) { seen.add(name); track("case_study_view", { ...pageCtx(), case_study_name: name }); io.unobserve(e.target); }
      }
    }, { threshold: 0.3 });
    document.querySelectorAll("[data-case-study]").forEach((el) => io.observe(el));
  }
}

/* Forms (the contact form and the free tracking review request share this code) */
document.querySelectorAll("[data-contact-form]").forEach(initForm);

/** Sends a validated inquiry. Resolves to { ok, errors?, error? }; ok only when the destination accepted it. */
async function deliver(form, value, botcheck, lang, tracking) {
  const post = async (url, body) => {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
    let json = null;
    try { json = await res.json(); } catch {}
    return { res, json };
  };

  const key = form.dataset.web3formsKey;
  if (key) {
    // Honeypot: real people never fill it. Answer like a success so bots learn nothing; nothing is delivered.
    if (botcheck.trim()) return { ok: true };
    const { name, email, link, stage, message } = value;
    const fields = tracking
      ? {
          subject: `Free tracking review request: ${name}${value.app ? ` (${value.app})` : ""}`,
          form: tracking.form,
          app_name: value.app || "-",
          app_or_website: link || "-",
          analytics_and_ad_tools: value.tools || "-",
          country: value.country || "-",
          whatsapp: value.whatsapp || "-",
          campaign_source: JSON.stringify(tracking.source),
        }
      : { subject: `New inquiry from the website: ${name}`, app_or_website: link || "-", product_stage: stage || "-" };
    const { res, json } = await post(form.dataset.web3formsEndpoint, {
      access_key: key,
      from_name: "Faris Sallam website",
      replyto: email,
      name, email, message,
      language: lang,
      ...fields,
    });
    return { ok: res.ok && !!json && (json.success === true || json.success === "true") };
  }

  const { res, json } = await post(form.dataset.endpoint, { ...value, ...(tracking || {}), botcheck, language: lang });
  return { ok: res.ok && !!json && json.ok === true, errors: res.status === 400 && json ? json.errors : undefined, error: json ? json.error : undefined };
}

function initForm(form) {
  const msgs = JSON.parse(form.dataset.messages);
  const lang = form.dataset.lang;
  const formId = form.dataset.formId || "contact";
  const isTracking = formId === "tracking-review";
  const status = form.querySelector("[data-status]");
  const success = form.parentElement.querySelector("[data-success]");
  const submit = form.querySelector("button[type=submit]");
  const label = submit.dataset.label;
  // field name -> input id. Forms that mark their inputs with data-fld use those, the original contact form uses fixed ids.
  const marked = [...form.querySelectorAll("[data-fld]")];
  const fieldMap = marked.length ? Object.fromEntries(marked.map((el) => [el.dataset.fld, el.id])) : { name: "f-name", email: "f-email", link: "f-link", message: "f-message" };
  const ids = Object.values(fieldMap);
  const errorText = { required: msgs.required, email: msgs.invalidEmail, link: msgs.invalidLink, phone: msgs.invalidPhone || msgs.required, too_long: msgs.tooLong };
  const validate = isTracking ? validateTrackingRequest : validateInquiry;
  let busy = false;
  let leadSent = false;
  let started = false;

  function clearErrors() {
    for (const id of ids) {
      const input = document.getElementById(id);
      const err = document.getElementById(`${id}-err`);
      input.removeAttribute("aria-invalid");
      err.hidden = true; err.textContent = "";
    }
    status.className = "status"; status.textContent = "";
  }

  function showErrors(errors) {
    for (const [field, code] of Object.entries(errors)) {
      const id = fieldMap[field]; if (!id) continue;
      const input = document.getElementById(id);
      const err = document.getElementById(`${id}-err`);
      input.setAttribute("aria-invalid", "true");
      err.textContent = errorText[code] || msgs.required; err.hidden = false;
    }
    // focus the first invalid field in DOM order
    ids.map((id) => document.getElementById(id)).find((el) => el.getAttribute("aria-invalid") === "true")?.focus();
    if (isTracking) track("form_error", { ...pageCtx(), form_id: formId, error_fields: Object.keys(errors).filter((f) => fieldMap[f]).join(",") });
  }

  function fail(note) {
    status.className = "status error";
    status.textContent = msgs.failure + (note ? ` ${note}` : "");
  }

  // Clear a field's error as soon as the person edits it
  for (const id of ids) {
    document.getElementById(id).addEventListener("input", (e) => {
      e.target.removeAttribute("aria-invalid");
      const err = document.getElementById(`${id}-err`); err.hidden = true; err.textContent = "";
    });
  }

  if (isTracking) form.addEventListener("input", () => { if (!started) { started = true; track("form_start", { ...pageCtx(), form_id: formId }); } }, { once: false });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    clearErrors();

    const data = Object.fromEntries(new FormData(form).entries());
    const result = validate(data);
    if (!result.ok) { showErrors(result.errors); return; }

    busy = true;
    submit.disabled = true; submit.setAttribute("aria-busy", "true");
    status.className = "status pending"; status.textContent = msgs.pending;
    if (isTracking) track("form_submit", { ...pageCtx(), form_id: formId });

    try {
      const sent = await deliver(form, result.value, String(data.botcheck || ""), lang, isTracking ? { form: formId, source: Object.fromEntries(SOURCE_KEYS.filter((k) => source[k]).map((k) => [k, source[k]])) } : null);

      if (sent.ok) {
        // The destination accepted the message: only now do we confirm and count a lead.
        form.hidden = true;
        success.textContent = msgs.success; success.hidden = false; success.focus();
        form.reset();
        if (!leadSent) {
          leadSent = true;
          if (isTracking) track("generate_lead", { ...pageCtx(), form_id: formId, conversion_type: "free_tracking_review", lead_source: source.utm_source || source.referrer || "direct" });
          else track("generate_lead", { form_id: formId, page_language: lang });
        }
      } else if (sent.errors) {
        status.className = "status"; status.textContent = "";
        showErrors(sent.errors);
      } else {
        fail(sent.error === "not_configured" ? form.dataset.previewNote || "" : "");
      }
    } catch {
      fail("");
    } finally {
      busy = false;
      submit.disabled = false; submit.removeAttribute("aria-busy"); submit.textContent = label;
    }
  });
}
