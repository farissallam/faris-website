# Mobile app tracking page — evidence, redactions and approvals

Page: `/en/mobile-app-tracking/` and `/ar/mobile-app-tracking/` (copy in `content/tracking.{en,ar}.mjs`, images in
`content/tracking.evidence.mjs` → `public/assets/evidence/`, builder in `src/lib/tracking-page.mjs`).

Status: **preview only**. Nothing here was published to production, and no client is named on the page.

Evidence types: **A** client-confirmed document · **B** screenshot taken from the platform · **C** own working document ·
**D** recommendation / method (not a result) · **E** unverified · **F** excluded.

## 1. Claims → sources

All sources are in Faris's Google Drive portfolio (folder `1i6bgq2Z_b5pISkCFOKg40zVVpASYH9Pr`). Read-only; nothing was changed there.

### Ride-hailing app · Kuwait (Driver KWT, folder `1rALlQmx-rfXwp92VJOsj-3iVSItqH-hA`)

Case-study doc: `1T3_BO8W-s5A9z3XXzK_uIhl8EZD7Lv-tqA0I2X_H0xw` (4–17 Dec 2026). Type **C** unless a screenshot is listed.

| Claim on the page | Source | Type |
|---|---|---|
| Paid share of installs 11% → 55% (2,544 of 4,597 in the last 7 days to 17 Dec) | doc, results section | C |
| ~89% of installs recorded as organic at handover | doc, audit section | C |
| AppsFlyer revenue far above real ride revenue (no multiplier or amounts shown) | doc, audit section (AppsFlyer revenue vs real af_purchase, 8 Nov–3 Dec; amounts are in the source doc only) | C |
| TikTok iOS: 503 AppsFlyer events ignored, 0 from SDK → 70,834 | screenshots `12_TikTok_iOS_503_MMP_events_0_SDK` (`1_DA60Ie1sAyvBRrdW0RFtchahI1f8dkm`) and `06_TikTok_iOS_70834_MMP_events` (`1JqB6OFoR24_GkRo3cVQuCiOlsKWCBTrF`) | B |
| Paid-ride event live on Meta, Google, TikTok, Snapchat, X (0 → 5) | doc + Meta postback screenshots `01_AppsFlyer_Meta_postbacks_this_partner_only` (`1ASua_n5h-zNLOcSJvA8wWIlCKtUbwuGj`), `…_all_media_sources_with_purchase` (`1kliw4Iz-aP9sRg0_t5rjVV30wpZbpxks`) | B + C |
| Meta events flat for ~4 weeks, then ~1,000–4,400/day from 6 Dec | `06_Meta_events_flat_for_28_days` (`1N2ma8Jq2VHF-7PW28nr1ocAyXCK1te66`), `03_Meta_events_from_6_Dec` (`1mdafln537HlpweEFVxOac0eS51_B_Key`) | B |
| 144 paid rides attributed in 7 days | doc | C |
| 10 integrations re-saved, SKAN 4.0 schema rebuilt (TikTok map 0 → 62 of 63; Snap 62/63) | doc | C |
| Still open: SDK update (Android sends almost nothing), revenue still on ride request / wallet top-up, re-engagement attribution off, only two weeks of data | doc | C |

Deliberately **not** shown: spend, cost per ride, revenue amounts, the client's name, app/pixel/account IDs.
The page also says that traffic grew in the same period, so volume reflects both the fix and more spend.

### Services marketplace app · Australia (Otasky, folder `1ehPpaLxRKtkYTvBFpmtopLuaa6bDfk2K`)

Sources: PDF `1vRLIRCdu_rn0HTipnnyO42As3Lcck50S`, DOCX `190I_eFCc3ZhSKiFv2OR7evNjE0IBa-oE` (Nov–Dec 2026). Type **C**.

| Claim | Source | Type |
|---|---|---|
| Day-one audit: 703 Dart files, ~94,600 lines | PDF | C |
| Meta SDK disabled after an iOS crash; no Firebase, no MMP, 2 SKAN IDs, no crash reporting | PDF | C |
| Landing-page tag container built from empty to published: 8 tags, 2 triggers, 7 variables, verified live | PDF | C |
| 40+ event taxonomy with primary/secondary priority; AppsFlyer chosen over Branch | PDF | C — framed as **method**, not result |
| AppsFlyer live view, 30 Nov–6 Dec: 64 attributions (16 paid, 48 organic) | `Appsflyer After Tracking Setup&Event Mapping.png` (`1sEmHuEaLhsS0_ScyWh9cCMrBRsEnkNzW`) | B |
| Meta received events from AppsFlyer: 0 (9–14 Nov) → 52 activation / 3 purchase / 1 registration / 211 installs (23 Nov–6 Dec); small, last received 9–13 days before capture | `Meta Before Tracking Setup.png` (`1lt4qkg9a8jDyB305eFJjM5UBEpiMYn6x`), `Meta After Tracking Setup.png` (`1rbZcrg4eft__uOB6Q2cPY09FIs8xQYk9`) | B — different windows, stated on the page |
| AppsFlyer before (7–13 Nov: no installs by source, events panel error) vs after (7 Nov–6 Dec: installs by source, top in-app events with counts) | `Appsflyer Before Tracking Setup&Event Mapping.png` (`17GfHss49oiKSlY08-P5JkUjGlsyfncNF`), `Appsflyer After Tracking Setup&Event Mapping.png` (`1X8nRa2fHjzLGH0jp8Q36pBTCrmWoWJ8p`) | B — windows differ, includes test traffic; stated on the page |
| Installs by source, 30 Nov–6 Dec: 48 organic, 14 Google Ads, 2 Facebook Ads | `Appsflyer Platform Breakdown.png` (`1E7rGc1qWNNyxTm3Xqpjg1fWU8t-7uDo3`) | B — impressions/clicks shown, spend not |

No revenue or growth claim is made for this case.

### Other claims
- Platforms listed in the hero (AppsFlyer, SKAdNetwork, Meta, Google Ads, TikTok, Snapchat, X, Apple Ads): each appears in the two documents above. Firebase / Adjust / Mixpanel are **not** claimed; the FAQ says fit is confirmed after a look.
- "Works alongside your developers", "no admin access needed to start", the review scope and the next steps: **D** (how the service works; Faris to confirm).
- Role line ("audit, measurement design, configuration, campaign build; app code sits with the client's developers"): from the docs, **needs approval**.

## 2. Excluded evidence (and why)

| Item | Reason |
|---|---|
| Otasky AppsFlyer cost and eCPI values | client financial detail; the two values are painted over in the published image (see §3), so the page makes no cost claim |
| Clean Basket folder (`1YqTV1XBAzRl4AP60BvO36pkyUFvgHRH5`) | only 5 dashboard captures, no tracking narrative; one shows a personal email address |
| Portfolio PDF figures (e.g. "+$100M revenue") | unverified, and the byline reads "Hisham Sallam / Senior Media Buyer" (unresolved) |
| "Complete Profile" PDF (`1jWkuxb7Nc-94GhL4fv2dnFjaKnglEHIS`) | personal information, marked not to be shared |
| Sijam "royal family visited"; duplicated "+270,000 SAR" figure | unverified / duplicated |
| Otasky PDF byline "Saif Sallam", client legal name, client contact | must not be published |

Note: the Otasky Meta and AppsFlyer before/after captures were first left out because the windows differ and the volumes are small.
They are now included **with those limits written on the page** (captions + notes), and without any performance claim.

## 3. Redaction manifest

Redactions are **painted into the image pixels** (flat rectangle `#E2E6ED` with a 2 px border) before the WebP is exported;
nothing is hidden with CSS. Coordinates are in the original image. Red annotation boxes drawn by Faris in the originals were kept.

| Published file | Source file id | Removed |
|---|---|---|
| `ride-hailing-tiktok-before.webp` | `1_DA60Ie1sAyvBRrdW0RFtchahI1f8dkm` | 3 boxes: data-source names / app IDs (26,30–640,98), (938,30–1500,98), (26,436–640,468) |
| `ride-hailing-tiktok-after.webp` | `1JqB6OFoR24_GkRo3cVQuCiOlsKWCBTrF` | 4 boxes: account/profile bar (1336,12–1518,48) and three app-name/ID blocks |
| `ride-hailing-meta-postbacks-before.webp` | `1ASua_n5h-zNLOcSJvA8wWIlCKtUbwuGj` | none needed |
| `ride-hailing-meta-postbacks-after.webp` | `1kliw4Iz-aP9sRg0_t5rjVV30wpZbpxks` | cropped to (237,40)–(1568,703): removes the email top bar and sidebar |
| `ride-hailing-meta-events-before.webp` | `1N2ma8Jq2VHF-7PW28nr1ocAyXCK1te66` | 1 box: dataset name/ID (1470,50–1700,112) |
| `ride-hailing-meta-events-after.webp` | `1mdafln537HlpweEFVxOac0eS51_B_Key` | 3 boxes: email top bar, app dropdown with avatar, dataset ID |
| `marketplace-appsflyer-live.webp` | `1sEmHuEaLhsS0_ScyWh9cCMrBRsEnkNzW` | cropped to the dashboard body (removes email bar and sidebar); 3 boxes painted over: the app-icon selector, the "Cost of installs" value and the eCPI value |
| `marketplace-meta-before.webp` | `1lt4qkg9a8jDyB305eFJjM5UBEpiMYn6x` | 1 box over the app name and app ID |
| `marketplace-meta-after.webp` | `1rbZcrg4eft__uOB6Q2cPY09FIs8xQYk9` | 1 box over the app name and app ID |
| `marketplace-appsflyer-before.webp` | `17GfHss49oiKSlY08-P5JkUjGlsyfncNF` | cropped to the dashboard body (removes email bar, sidebar); 1 box over the app-icon selector |
| `marketplace-appsflyer-events.webp` | `1X8nRa2fHjzLGH0jp8Q36pBTCrmWoWJ8p` | same crop and box |
| `marketplace-appsflyer-sources.webp` | `1E7rGc1qWNNyxTm3Xqpjg1fWU8t-7uDo3` | same crop and box |

`tests/tracking.test.mjs` fails the build if any page text mentions a client name, a personal email address, or known app/pixel IDs.
Once more: **re-check each image by eye before launch** — the redactions were verified visually in this session, not by OCR.

## 4. Approvals needed before this goes public

1. **Client names**: both cases are anonymised. To name a client, get written approval, then change the `tag`/`h3` in `content/tracking.*.mjs` (no toggle).
2. ~~"About 18× overstated revenue"~~ — removed from the page to avoid needing approval; the page now says only "far above" with no figures.
3. **Role wording** for both cases.
4. **Firebase / Adjust / Mixpanel**: say so if there's real experience, with a source.
5. **Privacy sentence** in the form (`form.privacy`, marked `OWNER REVIEW`) — it says the campaign link that brought the visitor is saved with the request.
6. **Otasky and Driver**: confirm the image copies with the redactions above are acceptable. The Google Ads / Facebook Ads impression and click counts in the sources table are the most sensitive visible figures.
7. Old portfolio PDF naming ("Hisham Sallam") and the Otasky byline ("Saif Sallam").

## 5. Missing evidence

- A tracking story for Clean Basket (screens only, no narrative).
- Subscription / refund / LTV examples; Firebase, Mixpanel, Adjust work.
- Client testimonials; permission to name clients.
- A booking link (`BOOKING_URL` is empty: the success state falls back to WhatsApp). No booking-confirmation mechanism exists, so `meeting_booked` is not tracked.
- A professional photograph for the About section / hero.

## 6. Analytics events (GTM / dataLayer)

All events on the landing page and the case-study pages carry `page_type` (`tracking_landing` / `tracking_case_study`), `service_name`,
`page_language`, `page_variant` (`base`) and any `utm_*` present, plus `funnel_stage` (`awareness`, `consideration`, `conversion`).
**Never** a name, email, phone, message, app name or link. (The general contact form keeps its original payloads, without `funnel_stage`.)

| Event | When |
|---|---|
| `landing_view` | landing page load (`lead_source` = utm_source, referring host or `direct`) |
| `engaged_visit` | 20 s on the page while visible, or scrolled past 50% (once) |
| `cta_click` | any `data-cta` button (`cta_location`: `header`, `hero_primary`, `hero_secondary`, `after_pain_points`, `free_review_section`, `sample_review`, `after_case_study_kuwait`, `after_case_study_australia`, `case_top_kuwait`, `case_top_australia`, `sticky_mobile`; `cta_text`) |
| `sample_review_view` | the sample review is opened |
| `case_study_view` | a summary is 30% in view on the landing page, or a full case-study page loads (`case_study_name`) |
| `case_study_expand` | the "dates, tools and limits" disclosure of a summary is opened |
| `case_study_open` | a "View the full case study" link is clicked |
| `evidence_interaction` | a screenshot is enlarged, or Before/After is switched (`interaction`: `enlarge`, `show_before`, `show_after`; `evidence_id`) |
| `faq_expand` | "More questions" is opened |
| `form_view` | the form is 25% in view (once) |
| `form_start` / `form_error` (`error_fields`: field names only) / `form_submit` (client-side valid, not a honeypot hit) | form interaction |
| `generate_lead` | **only after the destination accepted the request**; once per request; never for invalid, failed or honeypot submissions (`form_id: tracking-review`, `conversion_type: free_tracking_review`, `lead_source`, `cta_location: final_form`) |
| `whatsapp_click` | a WhatsApp link (`cta_location`: `hero`, `sticky_mobile`, `final_form`, `thank_you`, `case_bottom`) — not a conversation |
| `booking_click` | the booking link in the success state (only rendered when `BOOKING_URL` is set) — not a meeting |
| `meeting_booked` | **not implemented**: there is no booking system with a confirmation callback yet |

GTM: create triggers for the new event names; mark only `generate_lead` as the conversion. The campaign tags are kept in
`sessionStorage` (`fs-src`) so they survive the move between the landing page, the case-study pages and the form.

Future experiments (not running): the `<main>` element carries `data-variant="base"`, which is sent as `page_variant`. A variant
build can set another value without touching the tracking code. Candidate tests: headline, lead magnet name, short vs
progressive form, form-first vs WhatsApp-first, commercial vs technical proof, avatar vs photograph.

## 7. Page structure and form delivery

Landing page: hero → proof strip (0→5 and 144 from the Kuwait project, 40+ from the Australian project) → four problems →
free review with an illustrative sample (booking app with a 200 SAR booking split in four; labelled "not a real client") →
two case summaries → how it works → about → five FAQs (+ "More questions") → short form → in-page success state.
The full case studies (`/<lang>/mobile-app-tracking/<case-id>/`) keep every screenshot, the investigation, results and open items.
Old evidence anchors (`#<case-id>-<evidence-id>`) are forwarded to the full page by script.

The 11% → 55% install share and the TikTok 503 → 70,834 comparison are **only** on the full case-study page, with their context
(the TikTok number compares an ignored AppsFlyer source with the corrected source; it is not a sales comparison).

No professional photograph of the owner exists in the repository or the checked portfolio assets, so the page keeps the illustrated
avatar (small, in the About section). Add an approved photo before testing avatar vs photo.

`POST /api/contact` (or a direct browser post to Web3Forms when the key is a UUID) with `form: "tracking-review"` (validated by
`validateTrackingRequest`): required first name, app/website link and email; optional main challenge (a fixed list), app name,
country, WhatsApp, tools and details. Honeypot `botcheck`. Delivery = same env as the contact form (`WEB3FORMS_ACCESS_KEY` or
`CONTACT_WEBHOOK_URL`); on Web3Forms the subject is "Free tracking review request: <name> (<app>)", the English label of the
challenge arrives in `main_challenge` and the campaign tags in `campaign_source`. Without a key the preview says delivery isn't
configured and **never** shows success. The success state offers "Book my free call" only when `BOOKING_URL` is set; otherwise it
offers WhatsApp and says a reply will follow.
