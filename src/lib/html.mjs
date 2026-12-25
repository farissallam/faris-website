// @ts-check
import { pagePath } from "./routes.mjs";

/** @param {unknown} s */
export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Escape text, then turn [label](@route) / [label](https://…) into links.
 * @param {string} text
 * @param {"en"|"ar"} lang
 */
export function inline(text, lang) {
  return esc(text).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label, target) => {
    if (target.startsWith("@")) {
      const key = target.slice(1);
      if (!["home", "services", "articles", "about", "contact", "tracking"].includes(key)) throw new Error(`Unknown internal link ${target}`);
      return `<a href="${pagePath(lang, /** @type {any} */ (key))}">${label}</a>`;
    }
    if (!/^https:\/\//.test(target)) throw new Error(`External links must be https: ${target}`);
    return `<a href="${target}" rel="noopener">${label}</a>`;
  });
}

/** Strip inline link markup for plain-text uses (JSON-LD, meta). @param {string} text */
export const plain = (text) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
