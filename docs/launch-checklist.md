# Launch checklist

Production is **blocked** until the owner approves the preview and supplies the items below. Nothing here is guessed.

## 0. Vercel (chosen host)
- The repo is connected to Vercel; `vercel.json` sets the build (`npm run build` → `dist/`), trailing-slash redirects, language-specific 404s, and `api/contact.js` serves the form endpoint.
- Environment variables are set in Vercel → Project → Settings → Environment Variables (never in the repo): `WEB3FORMS_ACCESS_KEY` (or `CONTACT_WEBHOOK_URL`), optionally `BOOKING_URL`.
- **While the site stays on the default `*.vercel.app` address, leave `SITE_ENV` / `SITE_ORIGIN` unset.** The site is then built as a noindex preview, so search engines never index an address that will change.
- **When the new domain is linked:** add it in Vercel → Domains, set `SITE_ENV=production` and `SITE_ORIGIN=https://<new-domain>` (also `GTM_ID` if different), redeploy, then do section 4.
- Form emails go to the address the Web3Forms key was issued to. Create a key for the inbox that should receive inquiries, put it in `WEB3FORMS_ACCESS_KEY` and redeploy (it is read at build time). The key in the old site's public JavaScript (still in git history) delivers to the old inbox; disable it in Web3Forms once the new site is live.

## 1. Owner-supplied settings
- [ ] **Production origin** – the verified `https://…` address. Set `SITE_ENV=production` and `SITE_ORIGIN=https://…`. The production build refuses to run without it.
- [ ] **Contact delivery destination** – `WEB3FORMS_ACCESS_KEY` *or* `CONTACT_WEBHOOK_URL`, owned and verified by the owner. (The key in the old site's public JavaScript was deliberately not reused. The Web3Forms key is public by design: it is built into the contact page and the browser posts directly, because their free plan refuses server-side calls. Redeploy after changing it.)
- [ ] **Booking URL** (optional) – `BOOKING_URL`. No booking option is shown until it exists.
- [ ] **GTM** – confirm container `GTM_ID`; in GTM replace the old `form_submit` / `whatsapp_click` triggers with `generate_lead` (params `form_id`, `page_language`) and `booking_click` (`link_location`). No personal data is ever pushed.
- [ ] **Real publication dates** for both articles (`datePublished` / `dateModified` in `content/articles/*.mjs`). They are `null` on purpose; no date is invented or shown.
- [ ] Confirm WhatsApp number and LinkedIn URL in `site.config.mjs`.
- [ ] Review the contact page `dataNote` sentence (not part of supplied copy) so it matches the real delivery integration.

## 2. Before go-live (on the preview)
- [ ] Owner approves the preview in both languages on a phone and a desktop.
- [ ] `npm run verify` and `npm run test:e2e` pass.
- [ ] Send one real test inquiry through the configured destination; confirm it arrives and the success message appears only then.
- [ ] Simulate a destination outage; confirm the failure message appears and no `generate_lead` fires.

## 3. Hosting
- [ ] Missing routes return **HTTP 404** and serve `/en/404.html` or `/ar/404.html` (by URL prefix), root `404.html` otherwise. `server/serve.mjs` does this; static hosts need the equivalent rule.
- [ ] `/en/services` → 301 → `/en/services/` (trailing-slash canonical form).
- [ ] `/api/contact` is routed to the contact handler (`server/serve.mjs`, or `api/contact.js` on Vercel-style hosts — untested there).
- [ ] HTTPS is enforced; `SITE_ORIGIN` matches the final host so the Origin check on the form endpoint is active.
- [ ] Preview hosts stay noindex (default builds do this automatically).

## 4. After go-live
- [ ] Verify the site in Google Search Console (same origin), submit `/sitemap.xml`, run URL Inspection on `/en/`, `/ar/`, both articles.
- [ ] Confirm `robots.txt` references the sitemap, canonicals and hreflang are present (`view-source`), JSON-LD validates.
- [ ] GTM Preview: submit a test lead → exactly one `generate_lead`.
- [ ] Review at 2 and 6 weeks: impressions, clicks, queries, countries, landing pages, and **qualified inquiries**. Use this to decide what to write next and whether pages need changes.

## 5. Not included until approved material exists
Case studies, client names/logos, figures, testimonials. The previous site's versions remain in git history (commit `ec10076`) but were not verified or approved, so they are hidden. Re-adding them needs the owner's explicit approval (see `docs/content-guide.md`).

## Mobile app tracking landing page (`/{en,ar}/mobile-app-tracking/`)
See `docs/tracking-page-evidence.md` for sources, redactions and the approval list.
- [ ] Owner approves each item in section 4 of that document (client naming, the "18×" claim, role wording, privacy sentence).
- [ ] Re-check the seven evidence images by eye for any identifier before launch.
- [ ] GTM: add triggers for `cta_click`, `whatsapp_click`, `form_start`, `form_error`, `case_study_view`, `evidence_interaction`; keep `generate_lead` as the only conversion.
- [ ] Submit a real test request: it arrives with the app/tools/country/WhatsApp lines and `campaign_source`; exactly one `generate_lead` fires.

