// @ts-check
import { en } from "./en.mjs";
import { ar } from "./ar.mjs";
import enStrategy from "./articles/mobile-app-marketing-strategy.en.mjs";
import arDownloads from "./articles/increase-app-downloads.ar.mjs";
import { validateContent } from "./schema.mjs";

/** @type {Record<import("./schema.mjs").Lang, import("./schema.mjs").LangContent>} */
export const langs = { en, ar };

/** Register new articles here. Each article is its own file under content/articles/. */
/** @type {import("./schema.mjs").Article[]} */
export const articles = [enStrategy, arDownloads];

const problems = validateContent(langs, articles);
if (problems.length) throw new Error("Content validation failed:\n - " + problems.join("\n - "));
