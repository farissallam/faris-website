import test from "node:test";
import assert from "node:assert/strict";
import { handleContact } from "../server/contact.mjs";
import { mockDestination, valid, post } from "./helpers.mjs";

const j = async (r) => r.json();

test("rejects non-POST with 405", async () => {
  const r = await handleContact(new Request("http://x/api/contact"), {});
  assert.equal(r.status, 405); assert.equal(r.headers.get("allow"), "POST");
});

test("rejects non-JSON content type and oversize / malformed bodies", async () => {
  const r1 = await handleContact(new Request("http://x/", { method: "POST", headers: { "content-type": "text/plain" }, body: "hi" }), {});
  assert.equal(r1.status, 415);
  assert.equal((await post(handleContact, "{not json")).status, 400);
  assert.equal((await post(handleContact, JSON.stringify({ message: "x".repeat(25_000) }))).status, 413);
  assert.equal((await post(handleContact, "[1,2]")).status, 400);
});

test("server-side validation: required, email, link, length", async () => {
  const r = await post(handleContact, { name: "", email: "nope", link: "not a url", message: "" }, { WEB3FORMS_ACCESS_KEY: "k" });
  assert.equal(r.status, 400);
  const b = await j(r);
  assert.deepEqual(b.errors, { name: "required", email: "email", link: "link", message: "required" });
  const long = await post(handleContact, { ...valid, message: "x".repeat(5001) }, { WEB3FORMS_ACCESS_KEY: "k" });
  assert.equal((await j(long)).errors.message, "too_long");
});

test("missing delivery configuration is reported truthfully (503), never as success", async () => {
  const r = await post(handleContact, valid, {});
  assert.equal(r.status, 503);
  assert.deepEqual(await j(r), { ok: false, error: "not_configured" });
});

test("success is reported only after Web3Forms accepts; payload is complete and key stays server-side", async () => {
  const dest = await mockDestination();
  try {
    const r = await post(handleContact, valid, { WEB3FORMS_ACCESS_KEY: "secret-key", WEB3FORMS_ENDPOINT: dest.url });
    assert.equal(r.status, 200); assert.deepEqual(await j(r), { ok: true });
    assert.equal(dest.received.length, 1);
    const p = dest.received[0].body;
    assert.equal(p.access_key, "secret-key");
    assert.equal(p.email, "test@example.com"); assert.equal(p.replyto, "test@example.com");
    assert.equal(p.app_or_website, "https://example.com/app");
    assert.equal(p.product_stage, "live"); assert.equal(p.language, "en");
  } finally { await dest.close(); }
});

test("destination refusing the message → 502, not success", async () => {
  const dest = await mockDestination(() => ({ status: 200, json: { success: false, message: "invalid key" } }));
  const dest2 = await mockDestination(() => ({ status: 500, json: { error: "boom" } }));
  try {
    for (const d of [dest, dest2]) {
      const r = await post(handleContact, valid, { WEB3FORMS_ACCESS_KEY: "k", WEB3FORMS_ENDPOINT: d.url });
      assert.equal(r.status, 502); assert.deepEqual(await j(r), { ok: false, error: "delivery" });
    }
  } finally { await dest.close(); await dest2.close(); }
});

test("unreachable / slow destination → 502 within the timeout", async () => {
  const slow = await mockDestination(() => ({ delayMs: 400 }));
  try {
    const t = Date.now();
    const r = await post(handleContact, valid, { WEB3FORMS_ACCESS_KEY: "k", WEB3FORMS_ENDPOINT: slow.url }, {}, { timeoutMs: 100 });
    assert.equal(r.status, 502); assert.ok(Date.now() - t < 350);
    const dead = await post(handleContact, valid, { WEB3FORMS_ACCESS_KEY: "k", WEB3FORMS_ENDPOINT: "http://127.0.0.1:9/x" });
    assert.equal(dead.status, 502);
  } finally { await slow.close(); }
});

test("webhook delivery mode", async () => {
  const hook = await mockDestination();
  try {
    const r = await post(handleContact, valid, { CONTACT_WEBHOOK_URL: hook.url });
    assert.equal(r.status, 200);
    assert.equal(hook.received[0].body.message, valid.message);
    assert.equal(hook.received[0].body.access_key, undefined);
  } finally { await hook.close(); }
});

test("honeypot: looks like success to the bot but delivers nothing", async () => {
  const dest = await mockDestination();
  try {
    const r = await post(handleContact, { ...valid, botcheck: "gotcha" }, { WEB3FORMS_ACCESS_KEY: "k", WEB3FORMS_ENDPOINT: dest.url });
    assert.equal(r.status, 200); assert.equal(dest.received.length, 0);
  } finally { await dest.close(); }
});

test("origin check applies only when SITE_ORIGIN is configured", async () => {
  const dest = await mockDestination();
  const env = { WEB3FORMS_ACCESS_KEY: "k", WEB3FORMS_ENDPOINT: dest.url, SITE_ORIGIN: "https://site.example" };
  try {
    assert.equal((await post(handleContact, valid, env, { headers: { origin: "https://evil.example" } })).status, 403);
    assert.equal((await post(handleContact, valid, env, { headers: { origin: "https://site.example" } })).status, 200);
    assert.equal(dest.received.length, 1);
  } finally { await dest.close(); }
});

test("personal data is never written to the logs", async () => {
  const seen = [];
  const orig = [console.log, console.error, console.warn, console.info];
  for (const k of ["log", "error", "warn", "info"]) console[k] = (...a) => seen.push(a.join(" "));
  const dest = await mockDestination();
  try { await post(handleContact, valid, { WEB3FORMS_ACCESS_KEY: "k", WEB3FORMS_ENDPOINT: dest.url }); }
  finally { [console.log, console.error, console.warn, console.info] = orig; await dest.close(); }
  assert.equal(seen.filter((l) => l.includes("test@example.com") || l.includes("Installs")).length, 0);
});
