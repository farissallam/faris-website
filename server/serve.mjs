// @ts-check
/**
 * Preview / Node-host server: serves dist/ and the /api/contact endpoint.   node server/serve.mjs  (PORT, default 4173)
 * Behaviour mirrors a well-configured static host: trailing-slash redirects, per-language 404 pages with a real 404 status.
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { readFileSync, existsSync } from "node:fs";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { handleContact } from "./contact.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

const TYPES = /** @type {Record<string,string>} */ ({
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon",
});

/** @param {import("node:http").IncomingMessage} req */
async function toRequest(req, base) {
  /** @type {Buffer[]} */ const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 100_000) break; chunks.push(c); }
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
  const hasBody = !["GET", "HEAD"].includes(req.method || "GET");
  return new Request(new URL(req.url || "/", base), { method: req.method, headers, body: hasBody ? Buffer.concat(chunks) : undefined });
}

/** @param {{ port?: number, env?: Record<string,string|undefined>, fetchImpl?: typeof fetch }} [opts] */
export function createApp(opts = {}) {
  const env = opts.env ?? process.env;
  /** @type {{ isProduction?: boolean }} */
  let meta = {};
  try { meta = JSON.parse(readFileSync(join(dist, ".build-meta.json"), "utf8")); } catch {}
  const noindex = !meta.isProduction;

  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url || "/", "http://localhost");
      const base = {
        "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Frame-Options": "SAMEORIGIN",
        ...(noindex ? { "X-Robots-Tag": "noindex, nofollow" } : {}),
      };
      const send = (/** @type {number} */ status, /** @type {string|Buffer} */ body, /** @type {Record<string,string>} */ h = {}) => { res.writeHead(status, { ...base, ...h }); res.end(req.method === "HEAD" ? undefined : body); };

      if (url.pathname === "/api/contact") {
        const r = await handleContact(await toRequest(req, url.origin), env, { fetchImpl: opts.fetchImpl });
        const body = Buffer.from(await r.arrayBuffer());
        res.writeHead(r.status, { ...base, ...Object.fromEntries(r.headers) });
        return void res.end(body);
      }
      if (req.method !== "GET" && req.method !== "HEAD") return send(405, "Method Not Allowed", { Allow: "GET, HEAD" });

      let rel;
      try { rel = decodeURIComponent(url.pathname); } catch { return send(400, "Bad Request"); }
      const target = normalize(join(dist, rel));
      if (!target.startsWith(dist + sep) && target !== dist) return send(403, "Forbidden");
      if (rel.split("/").some((seg) => seg.startsWith("."))) return notFound(rel, send);

      let st = await stat(target).catch(() => null);
      if (st?.isDirectory()) {
        if (!rel.endsWith("/")) return send(301, "", { Location: rel + "/" + url.search });
        const idx = join(target, "index.html");
        st = await stat(idx).catch(() => null);
        if (!st) return notFound(rel, send);
        return send(200, await readFile(idx), { "Content-Type": TYPES[".html"], "Cache-Control": "no-cache" });
      }
      if (!st) return notFound(rel, send);
      const ext = extname(target);
      const immutable = url.searchParams.has("v") && rel.startsWith("/assets/");
      return send(200, await readFile(target), {
        "Content-Type": TYPES[ext] || "application/octet-stream",
        "Cache-Control": immutable || rel.startsWith("/assets/fonts/") ? "public, max-age=31536000, immutable" : "no-cache",
      });
    } catch (err) {
      res.writeHead(500, { "Content-Type": "text/plain" }); res.end("Server error");
      console.error("server error:", /** @type {Error} */ (err).message);
    }
  });

  async function notFound(/** @type {string} */ rel, /** @type {Function} */ send) {
    const file = rel.startsWith("/ar/") || rel === "/ar" ? "ar/404.html" : rel.startsWith("/en/") || rel === "/en" ? "en/404.html" : "404.html";
    const p = join(dist, file);
    return send(404, existsSync(p) ? await readFile(p) : "Not found", { "Content-Type": TYPES[".html"], "Cache-Control": "no-store" });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  createApp().listen(port, () => console.log(`Serving dist/ on http://localhost:${port}  (contact delivery: ${process.env.WEB3FORMS_ACCESS_KEY ? "Web3Forms" : process.env.CONTACT_WEBHOOK_URL ? "webhook" : "NOT CONFIGURED"})`));
}
