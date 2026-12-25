// @ts-check
/**
 * Evidence images for the mobile app tracking page.
 *
 * Every file under public/assets/evidence/ is a COPY of a screenshot from the owner's portfolio, exported with client
 * identifiers (app name, logo, app/pixel IDs, account names, e-mail addresses, profile photos) painted out in the pixels
 * themselves, never hidden with CSS. The originals are never modified or published. See docs/tracking-page-evidence.md
 * for the source of each image and exactly what was removed.
 */

/** @type {Record<string, { src: string, width: number, height: number }>} */
export const evidence = {
  "tiktok-before": { src: "/assets/evidence/ride-hailing-tiktok-before.webp", width: 1600, height: 599 },
  "tiktok-after": { src: "/assets/evidence/ride-hailing-tiktok-after.webp", width: 1568, height: 703 },
  "postbacks-before": { src: "/assets/evidence/ride-hailing-meta-postbacks-before.webp", width: 1600, height: 388 },
  "postbacks-after": { src: "/assets/evidence/ride-hailing-meta-postbacks-after.webp", width: 1331, height: 663 },
  "volume-before": { src: "/assets/evidence/ride-hailing-meta-events-before.webp", width: 1600, height: 748 },
  "volume-after": { src: "/assets/evidence/ride-hailing-meta-events-after.webp", width: 1440, height: 646 },
  "marketplace-meta-before": { src: "/assets/evidence/marketplace-meta-before.webp", width: 1600, height: 702 },
  "marketplace-meta-after": { src: "/assets/evidence/marketplace-meta-after.webp", width: 1600, height: 715 },
  "marketplace-appsflyer-before": { src: "/assets/evidence/marketplace-appsflyer-before.webp", width: 1600, height: 806 },
  "marketplace-appsflyer-events": { src: "/assets/evidence/marketplace-appsflyer-events.webp", width: 1600, height: 802 },
  "marketplace-appsflyer-sources": { src: "/assets/evidence/marketplace-appsflyer-sources.webp", width: 1600, height: 803 },
  "appsflyer-live": { src: "/assets/evidence/marketplace-appsflyer-live.webp", width: 1600, height: 823 },
};
