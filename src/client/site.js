// Progressive enhancement only: the pages read fine without this file.
import { validateInquiry, validateTrackingRequest, SOURCE_KEYS, CHALLENGES } from "./validate.js";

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
const STAGE = { landing_view: "awareness", engaged_visit: "awareness", case_study_view: "consideration", case_study_expand: "consideration", case_study_open: "consideration", evidence_interaction: "consideration", sample_review_view: "consideration", cta_click: "consideration", faq_expand: "consideration", form_view: "conversion", form_start: "conversion", form_error: "conversion", form_submit: "conversion", generate_lead: "conversion", whatsapp_click: "conversion", booking_click: "conversion" };
const landing = !!document.querySelector("main[data-page-type]");
const track = (event, params = {}) => { (window.dataLayer = window.dataLayer || []).push({ event, ...(landing && STAGE[event] ? { funnel_stage: STAGE[event] } : {}), ...params }); };

/* Booking: a click only means the visitor opened the scheduler. It is not a confirmed meeting. */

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
  page_variant: pageMain.dataset.variant || "base",
  ...Object.fromEntries(UTM.filter((k) => source[k]).map((k) => [k, source[k]])),
} : {};
document.querySelectorAll("[data-booking]").forEach((a) => a.addEventListener("click", () => track("booking_click", { ...pageCtx(), link_location: a.dataset.booking || "contact", cta_location: a.dataset.booking || "contact" })));

if (pageMain) {
  const isCasePage = pageMain.dataset.pageType === "tracking_case_study";
  const leadSource = () => source.utm_source || source.referrer || "direct";

  // Old deep links such as /en/mobile-app-tracking/#ride-hailing-kuwait-tiktok now live on the full case-study page.
  const forwardOldAnchors = () => {
    try {
      const paths = JSON.parse(pageMain.dataset.casePaths || "{}");
      const hit = Object.keys(paths).find((id) => location.hash.startsWith(`#${id}-`));
      if (hit) location.replace(paths[hit] + location.search + location.hash);
    } catch {}
  };
  forwardOldAnchors();
  addEventListener("hashchange", forwardOldAnchors);

  if (isCasePage) track("case_study_view", { ...pageCtx(), case_study_name: pageMain.dataset.caseStudy, lead_source: leadSource() });
  else track("landing_view", { ...pageCtx(), lead_source: leadSource() });

  document.querySelectorAll("[data-cta]").forEach((a) => a.addEventListener("click", () => track("cta_click", { ...pageCtx(), cta_location: a.dataset.cta, cta_text: a.textContent.trim() })));
  document.querySelectorAll("[data-whatsapp]").forEach((a) => a.addEventListener("click", () => track("whatsapp_click", { ...pageCtx(), cta_location: a.dataset.whatsapp, conversion_type: "whatsapp" })));
  document.querySelectorAll("[data-case-open]").forEach((a) => a.addEventListener("click", () => track("case_study_open", { ...pageCtx(), case_study_name: a.dataset.caseOpen })));
  document.querySelectorAll("[data-outbound]").forEach((a) => a.addEventListener("click", () => track("outbound_click", { ...pageCtx(), link_name: a.dataset.outbound })));
  document.querySelectorAll("details[data-sample]").forEach((d) => d.addEventListener("toggle", () => { if (d.open) track("sample_review_view", { ...pageCtx(), cta_location: "free_review_section" }); }));
  document.querySelectorAll("details[data-expand]").forEach((d) => d.addEventListener("toggle", () => {
    if (!d.open) return;
    if (d.dataset.expand === "faq") track("faq_expand", pageCtx());
    else track("case_study_expand", { ...pageCtx(), case_study_name: d.dataset.expand });
  }));

  if ("IntersectionObserver" in window) {
    const seen = new Set();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const name = e.target.dataset.caseStudy;
        if (e.isIntersecting && !seen.has(name)) { seen.add(name); track("case_study_view", { ...pageCtx(), case_study_name: name }); io.unobserve(e.target); }
      }
    }, { threshold: 0.3 });
    if (!isCasePage) document.querySelectorAll("[data-case-study]").forEach((el) => io.observe(el));
    const formEl = document.getElementById("tracking-form");
    if (formEl) {
      const fo = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { track("form_view", { ...pageCtx(), form_id: "tracking-review" }); fo.disconnect(); } }, { threshold: 0.25 });
      fo.observe(formEl);
    }
  }

  // Meaningful engagement: 20 seconds on the page while it is visible, or scrolled past half of it. Fires once.
  let engaged = false;
  const engage = () => { if (engaged) return; engaged = true; clearTimeout(engageTimer); removeEventListener("scroll", onScroll); track("engaged_visit", pageCtx()); };
  const engageTimer = setTimeout(() => { if (document.visibilityState === "visible") engage(); }, 20000);
  const onScroll = () => { if ((scrollY + innerHeight) / document.documentElement.scrollHeight >= 0.5) engage(); };
  addEventListener("scroll", onScroll, { passive: true });

  /* Evidence viewer: tap an image to read it full size (it scrolls sideways when wider than the screen). Without JS the link opens the image. */
  const lb = document.querySelector("[data-lightbox]");
  let lbOpener = null;
  if (lb && typeof lb.showModal === "function") {
    const lbImg = lb.querySelector("[data-lb-img]"), lbCap = lb.querySelector("[data-lb-cap]");
    document.querySelectorAll("a[data-lb]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      const im = a.querySelector("img");
      lbImg.src = a.getAttribute("href"); lbImg.alt = im ? im.alt : "";
      lbCap.textContent = a.closest("figure")?.querySelector("figcaption")?.textContent || "";
      lbOpener = a;
      lb.showModal();
      lb.querySelector(".lb-scroll").scrollTo(0, 0);
      track("evidence_interaction", { ...pageCtx(), case_study_name: a.dataset.caseName, evidence_id: a.dataset.evidence, interaction: "enlarge" });
    }));
    lb.querySelector("[data-lb-close]").addEventListener("click", () => lb.close());
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener("close", () => { lbImg.removeAttribute("src"); if (lbOpener) lbOpener.focus(); });
  }

  /* Before / After switch: one dashboard fills the screen at a time. Without JS both are shown one under the other. */
  document.querySelectorAll("[data-ba]").forEach((ba) => {
    const panes = [...ba.querySelectorAll("[data-ba-pane]")];
    if (panes.length !== 2) return;
    const tabs = document.createElement("div");
    tabs.className = "ba-tabs"; tabs.setAttribute("role", "tablist");
    const names = [ba.dataset.baBefore, ba.dataset.baAfter];
    const buttons = names.map((n, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.role = "tab"; b.textContent = n;
      b.id = `${ba.dataset.baId}-tab-${i}`;
      panes[i].setAttribute("role", "tabpanel"); panes[i].setAttribute("aria-labelledby", b.id);
      return b;
    });
    const select = (i, byUser) => {
      buttons.forEach((b, k) => { b.setAttribute("aria-selected", String(k === i)); b.tabIndex = k === i ? 0 : -1; panes[k].hidden = k !== i; });
      if (byUser) track("evidence_interaction", { ...pageCtx(), case_study_name: pageMain.dataset.caseStudy, evidence_id: ba.dataset.baId, interaction: i === 1 ? "show_after" : "show_before" });
    };
    buttons.forEach((b, i) => {
      b.addEventListener("click", () => select(i, true));
      b.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const n = 1 - i; select(n, true); buttons[n].focus(); e.preventDefault(); } });
      tabs.append(b);
    });
    ba.classList.add("is-tabbed");
    ba.prepend(tabs);
    select(0, false);
  });
}

/* Sticky action bar (phones). Shows once the main call to action has scrolled away, and steps aside for the form,
   typing, the on-screen keyboard, the image viewer and a finished request. */
const stickyBar = document.querySelector("[data-sticky]");
if (stickyBar && "IntersectionObserver" in window) {
  const anchor = document.querySelector('[data-cta="hero_primary"], [data-cta^="case_top"]');
  const formSection = document.getElementById("review");
  const state = { anchorVisible: true, formVisible: false, typing: false, keyboard: false, viewer: false, done: false };
  const apply = () => {
    const show = !state.anchorVisible && !state.formVisible && !state.typing && !state.keyboard && !state.viewer && !state.done;
    stickyBar.hidden = false;
    stickyBar.classList.toggle("on", show);
    stickyBar.setAttribute("aria-hidden", String(!show));
    stickyBar.querySelectorAll("a").forEach((a) => { a.tabIndex = show ? 0 : -1; });
  };
  if (anchor) new IntersectionObserver((en) => { state.anchorVisible = en[0].isIntersecting; apply(); }).observe(anchor);
  else state.anchorVisible = false;
  if (formSection && formSection.id === "review") new IntersectionObserver((en) => { state.formVisible = en[0].isIntersecting; apply(); }, { threshold: 0.05 }).observe(formSection);
  const isField = (el) => el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
  document.addEventListener("focusin", (e) => { if (isField(e.target)) { state.typing = true; apply(); } });
  document.addEventListener("focusout", () => { state.typing = false; apply(); });
  if (window.visualViewport) visualViewport.addEventListener("resize", () => { state.keyboard = visualViewport.height < innerHeight * 0.78; apply(); });
  const dlg = document.querySelector("[data-lightbox]");
  if (dlg) { dlg.addEventListener("close", () => { state.viewer = false; apply(); }); new MutationObserver(() => { state.viewer = dlg.open; apply(); }).observe(dlg, { attributes: true, attributeFilter: ["open"] }); }
  document.addEventListener("fs:lead", () => { state.done = true; apply(); });
  apply();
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
    if (botcheck.trim()) return { ok: true, bot: true };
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
          main_challenge: value.challenge ? CHALLENGES[value.challenge] : "-",
          campaign_source: JSON.stringify(tracking.source),
        }
      : { subject: `New inquiry from the website: ${name}`, app_or_website: link || "-", product_stage: stage || "-" };
    const { res, json } = await post(form.dataset.web3formsEndpoint, {
      access_key: key,
      from_name: "Faris Sallam website",
      replyto: email,
      name, email, message: message || "-",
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
    // An invalid optional field may sit inside the collapsed "more details" section: open it, then focus the first invalid field in DOM order.
    const bad = ids.map((id) => document.getElementById(id)).filter((el) => el.getAttribute("aria-invalid") === "true");
    bad.forEach((el) => { const d = el.closest("details"); if (d) d.open = true; });
    bad[0]?.focus();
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
    // A honeypot hit is a bot: nothing is measured or delivered, and it never counts as a lead.
    const isBot = String(data.botcheck || "").trim() !== "";
    if (isTracking && !isBot) track("form_submit", { ...pageCtx(), form_id: formId });

    try {
      const sent = await deliver(form, result.value, String(data.botcheck || ""), lang, isTracking ? { form: formId, source: Object.fromEntries(SOURCE_KEYS.filter((k) => source[k]).map((k) => [k, source[k]])) } : null);

      if (sent.ok) {
        // The destination accepted the message: only now do we confirm and count a lead.
        form.hidden = true;
        if (!success.hasAttribute("data-rich")) success.textContent = msgs.success;
        form.parentElement.classList.add("is-done");
        success.hidden = false; success.focus();
        form.reset();
        document.dispatchEvent(new CustomEvent("fs:lead"));
        if (!leadSent && !isBot) {
          leadSent = true;
          if (isTracking) track("generate_lead", { ...pageCtx(), form_id: formId, conversion_type: "free_tracking_review", lead_source: source.utm_source || source.referrer || "direct", cta_location: "final_form" });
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
