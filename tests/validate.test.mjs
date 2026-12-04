import test from "node:test";
import assert from "node:assert/strict";
import { validateInquiry, normaliseLink, isEmail } from "../shared/validate.mjs";

test("links: schemeless accepted, junk and non-http rejected", () => {
  assert.equal(normaliseLink("example.com/app"), "https://example.com/app");
  assert.equal(normaliseLink("https://apps.apple.com/app/id123"), "https://apps.apple.com/app/id123");
  for (const bad of ["javascript:alert(1)", "ftp://x.com", "localhost", "a b.com", "http://", ".com", "x."]) assert.equal(normaliseLink(bad), null, bad);
});
test("email", () => {
  for (const g of ["a@b.co", "first.last+tag@sub.example.org"]) assert.ok(isEmail(g), g);
  for (const b of ["a@b", "a b@c.com", "@c.com", "a@.com", ""]) assert.ok(!isEmail(b), b);
});
test("optional fields stay optional; unknown stage is dropped", () => {
  const r = validateInquiry({ name: " A ", email: "a@b.co", message: " hi ", stage: "weird" });
  assert.ok(r.ok); assert.deepEqual(r.value, { name: "A", email: "a@b.co", link: "", stage: "", message: "hi" });
});
test("non-string values are treated as empty, not crashing", () => {
  const r = validateInquiry({ name: 5, email: null, message: {} });
  assert.ok(!r.ok); assert.equal(r.errors.name, "required");
});
