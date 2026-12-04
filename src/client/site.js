// Progressive enhancement only: the pages read fine without this file.
import { validateInquiry } from "./validate.js";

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

/* Contact form */
const form = document.querySelector("[data-contact-form]");
if (form) initForm(form);

function initForm(form) {
  const msgs = JSON.parse(form.dataset.messages);
  const lang = form.dataset.lang;
  const status = form.querySelector("[data-status]");
  const success = document.querySelector("[data-success]");
  const submit = form.querySelector("button[type=submit]");
  const label = submit.dataset.label;
  const fieldMap = { name: "f-name", email: "f-email", link: "f-link", message: "f-message" };
  const errorText = { required: msgs.required, email: msgs.invalidEmail, link: msgs.invalidLink, too_long: msgs.tooLong };
  let busy = false;
  let leadSent = false;

  function clearErrors() {
    for (const id of Object.values(fieldMap)) {
      const input = document.getElementById(id);
      const err = document.getElementById(`${id}-err`);
      input.removeAttribute("aria-invalid");
      err.hidden = true; err.textContent = "";
    }
    status.className = "status"; status.textContent = "";
  }

  function showErrors(errors) {
    let first = null;
    for (const [field, code] of Object.entries(errors)) {
      const id = fieldMap[field]; if (!id) continue;
      const input = document.getElementById(id);
      const err = document.getElementById(`${id}-err`);
      input.setAttribute("aria-invalid", "true");
      err.textContent = errorText[code] || msgs.required; err.hidden = false;
      first = first || input;
    }
    // focus the first invalid field in DOM order
    const ordered = Object.values(fieldMap).map((id) => document.getElementById(id)).find((el) => el.getAttribute("aria-invalid") === "true");
    (ordered || first)?.focus();
  }

  function fail(note) {
    status.className = "status error";
    status.textContent = msgs.failure + (note ? ` ${note}` : "");
  }

  // Clear a field's error as soon as the person edits it
  for (const id of Object.values(fieldMap)) {
    document.getElementById(id).addEventListener("input", (e) => {
      e.target.removeAttribute("aria-invalid");
      const err = document.getElementById(`${id}-err`); err.hidden = true; err.textContent = "";
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    clearErrors();

    const data = Object.fromEntries(new FormData(form).entries());
    const result = validateInquiry(data);
    if (!result.ok) { showErrors(result.errors); return; }

    busy = true;
    submit.disabled = true; submit.setAttribute("aria-busy", "true");
    status.className = "status pending"; status.textContent = msgs.pending;

    try {
      const res = await fetch(form.dataset.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...result.value, botcheck: data.botcheck || "", language: lang }),
      });
      let json = null;
      try { json = await res.json(); } catch {}

      if (res.ok && json && json.ok === true) {
        // The destination accepted the message: only now do we confirm and count a lead.
        form.hidden = true;
        success.textContent = msgs.success; success.hidden = false; success.focus();
        form.reset();
        if (!leadSent) { leadSent = true; track("generate_lead", { form_id: "contact", page_language: lang }); }
      } else if (res.status === 400 && json && json.errors) {
        status.className = "status"; status.textContent = "";
        showErrors(json.errors);
      } else {
        fail(json && json.error === "not_configured" ? form.dataset.previewNote || "" : "");
      }
    } catch {
      fail("");
    } finally {
      busy = false;
      submit.disabled = false; submit.removeAttribute("aria-busy"); submit.textContent = label;
    }
  });
}
