import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { root } from "./helpers.mjs";

const KEY = "00000000-0000-4000-8000-000000000000";
const configWith = (key) => JSON.parse(execFileSync(process.execPath, ["--input-type=module", "-e",
  'const { config } = await import("./site.config.mjs"); console.log(JSON.stringify(config.web3forms));'],
  { cwd: root, env: { ...process.env, SITE_ENV: "", SITE_ORIGIN: "", WEB3FORMS_ENDPOINT: "", WEB3FORMS_ACCESS_KEY: key }, stdio: ["ignore", "pipe", "ignore"] }).toString());

test("a Web3Forms key is used for direct browser delivery", () => {
  assert.deepEqual(configWith(` ${KEY}\n`), { key: KEY, endpoint: "https://api.web3forms.com/submit" });
});

test("a value that is not a Web3Forms key is never published", () => {
  for (const v of ["", "sk_live_abc123", "https://example.com", `${KEY}x`]) assert.equal(configWith(v).key, "");
});
