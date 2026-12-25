# Faris Sallam — website

Bilingual (English LTR / Arabic RTL) site for Faris Sallam, independent mobile app growth consultant. Zero-dependency Node static generator (Node ≥ 20) plus a small contact-form endpoint.

```bash
npm start            # build (preview mode) and serve on http://localhost:4173
npm run build        # build into dist/
npm run verify       # lint + site invariants + unit/integration tests
npm run test:e2e     # real-browser checks (needs Playwright; screenshots in .e2e/)
```

## Where things live
- `content/` – all copy and articles (see `docs/content-guide.md`)
- `src/lib/` – templates, SEO (canonical, hreflang, sitemap, JSON-LD)
- `src/client/` – CSS and progressive-enhancement JS
- `shared/validate.mjs` – form validation used by both browser and server
- `server/` – static server + contact handler (`api/contact.js` is a Vercel-style adapter)
- `public/assets/` – avatar, favicons, self-hosted fonts (Inter, Cairo)
- `docs/` – launch checklist, URL inventory/redirects, content guide

The mobile app tracking landing page (`src/lib/tracking-page.mjs`, copy in `content/tracking.*.mjs`, redacted screenshots in `public/assets/evidence/`) is documented in `docs/tracking-page-evidence.md`.

## Preview vs production
Default builds are **preview**: `noindex, nofollow` everywhere, no canonical/hreflang/sitemap/JSON-LD/GTM, `robots.txt` disallows all. The live build needs a verified origin:

```bash
SITE_ENV=production SITE_ORIGIN=https://example.com npm run build
```

It fails without `SITE_ORIGIN`. See `.env.example` for all settings (contact delivery, GTM, booking URL) and `docs/launch-checklist.md` before releasing.

## Deploying (Vercel)
`vercel.json` configures the build and routes. Set `WEB3FORMS_ACCESS_KEY` (and optionally `BOOKING_URL`) in the Vercel project's environment variables. Leave `SITE_ENV`/`SITE_ORIGIN` unset until the final domain is linked (the site stays noindex); then set both and redeploy. Details: `docs/launch-checklist.md`.

## Brand
Colours and fonts follow the supplied Brand DNA (navy `#091A3E`, indigo `#29345D`, blue `#5074BF`, shirt `#EFE7E7`, cool `#BEBCC9`, warm `#F0BC9E`). The Brand DNA contains no standalone logo file, so the header uses the name "Faris Sallam" as a wordmark. The PDF itself is not committed.
