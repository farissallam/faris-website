// @ts-check
/** Dependency-free lint: every JS/MJS file must parse, and no stray debug output or TODO markers ship. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const SKIP = new Set(["node_modules", "dist", ".git", ".e2e"]);
/** @type {string[]} */ const files = [];
(function walk(/** @type {string} */ dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if ([".js", ".mjs"].includes(extname(p))) files.push(p);
  }
})(root);

let bad = 0;
for (const f of files) {
  const r = spawnSync(process.execPath, ["--check", f], { encoding: "utf8" });
  if (r.status !== 0) { bad++; console.error(`SYNTAX ${relative(root, f)}\n${r.stderr}`); }
  const src = readFileSync(f, "utf8");
  if (f.endsWith("lint.mjs")) continue;
  if (/\bdebugger\b/.test(src)) { bad++; console.error(`debugger statement in ${relative(root, f)}`); }
  if (/\b(TODO|FIXME|XXX)\b/.test(src)) { bad++; console.error(`unresolved TODO/FIXME in ${relative(root, f)}`); }
}
console.log(`lint: ${files.length} files checked, ${bad} problem(s)`);
process.exit(bad ? 1 : 0);
