import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function buildPreview() {
  execFileSync(process.execPath, ["scripts/build.mjs"], { cwd: root, env: { ...process.env, SITE_ENV: "", SITE_ORIGIN: "" }, stdio: "pipe" });
}

/** A stand-in for the delivery destination. Records what it receives; answers with a configurable status/body. */
export async function mockDestination(handler) {
  const received = [];
  const srv = createServer(async (req, res) => {
    let body = ""; for await (const c of req) body += c;
    let parsed = null; try { parsed = JSON.parse(body); } catch {}
    received.push({ method: req.method, url: req.url, body: parsed });
    const { status = 200, json = { success: true }, delayMs = 0 } = handler ? handler(parsed) : {};
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(json));
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  return { url: `http://127.0.0.1:${srv.address().port}/submit`, received, close: () => new Promise((r) => srv.close(r)) };
}

export const valid = { name: "Test Person", email: "test@example.com", link: "example.com/app", stage: "live", message: "Installs are up but activation is flat.", botcheck: "", language: "en" };

export const post = (handleContact, body, env = {}, init = {}, opts = {}) =>
  handleContact(new Request("http://localhost/api/contact", { method: "POST", headers: { "content-type": "application/json", ...(init.headers || {}) }, body: typeof body === "string" ? body : JSON.stringify(body) }), env, opts);
