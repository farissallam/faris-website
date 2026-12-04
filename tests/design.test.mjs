import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./helpers.mjs";

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// Pairs actually used by the stylesheet. Normal text needs 4.5:1; large/UI needs 3:1.
const PAIRS = [
  ["body text on paper", "#091A3E", "#EFE7E7", 4.5], ["secondary text on paper", "#29345D", "#EFE7E7", 4.5], ["secondary text on card", "#29345D", "#F8F4F3", 4.5],
  ["links on paper", "#2B4A98", "#EFE7E7", 4.5], ["headings on navy", "#EFE7E7", "#091A3E", 4.5], ["secondary text on navy", "#BEBCC9", "#091A3E", 4.5],
  ["secondary text on indigo card", "#BEBCC9", "#29345D", 4.5], ["links on navy", "#A9C0F5", "#091A3E", 4.5], ["primary button", "#091A3E", "#F0BC9E", 4.5],
  ["navy button", "#EFE7E7", "#091A3E", 4.5], ["error text on card", "#9B1C13", "#F8F4F3", 4.5], ["success text", "#14361B", "#E7EEE6", 4.5],
  ["footer text", "#BEBCC9", "#06122C", 4.5], ["field border on card (UI)", "#7C84A3", "#F8F4F3", 3],
];
for (const [name, fg, bg, min] of PAIRS) test(`contrast: ${name} ≥ ${min}`, () => assert.ok(contrast(fg, bg) >= min, `${contrast(fg, bg).toFixed(2)}`));

test("every colour in the stylesheet's contrast table is still present in the CSS (guards against drift)", () => {
  const css = readFileSync(join(root, "src/client/styles.css"), "utf8").toLowerCase();
  for (const hex of ["#091a3e", "#29345d", "#5074bf", "#efe7e7", "#bebcc9", "#f0bc9e"]) assert.ok(css.includes(hex), `brand colour ${hex} missing`);
});

test("stylesheet uses logical properties for layout (no physical left/right margins or paddings)", () => {
  const css = readFileSync(join(root, "src/client/styles.css"), "utf8");
  const offenders = css.match(/(?:margin|padding)-(?:left|right)\s*:/g) || [];
  assert.deepEqual(offenders, []);
});
