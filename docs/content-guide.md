# Content guide

All copy is in `content/` as typed JavaScript objects; templates contain no copy. `npm run build` validates structure (non-empty strings, meta descriptions ≤ 200 chars, matching service ids across languages, valid slugs and dates, https further-reading links) and fails with a clear message otherwise.

- `content/en.mjs`, `content/ar.mjs` – UI strings and all page copy.
- `content/articles/<slug>.<lang>.mjs` – one file per article (blocks: `p`, `ol`, `ul`; sections with ids). Register in `content/index.mjs`.
- Inline links: `[label](@services)` (internal route key) or `[label](https://…)`.
- Dates: set `datePublished` / `dateModified` to `YYYY-MM-DD` **only** with real dates. While `null`, no date is displayed or put in structured data.
- A true translation pair? Add it only when both articles genuinely cover the same content; then add them to the alternates logic in `src/lib/pages.mjs`. Until then switching goes to the articles index.
- **Case studies / clients / figures / testimonials**: no schema or page exists on purpose. Add them only with owner-approved material (approved wording, permission to name clients, source for each figure).
- Items outside the supplied copy (flagged for review): UI labels (menu, skip link, breadcrumb, TOC heading, "Other ways to reach me"), the 404 copy, the contact `dataNote`, avatar alt text.
