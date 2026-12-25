// @ts-check
/**
 * English copy for /en/mobile-app-tracking/. The Arabic file (tracking.ar.mjs) must keep the same structure.
 *
 * EVIDENCE RULE: every factual claim here maps to a screenshot or document in the owner's portfolio
 * (see docs/tracking-page-evidence.md). Client names are withheld until each client confirms in writing.
 * Do not add numbers that are not in that evidence file.
 */

export const trackingEn = {
  meta: {
    title: "Mobile App Tracking & Attribution Audit | Faris Sallam",
    description:
      "Independent mobile app tracking and attribution specialist. Find out whether your app, analytics and ad platforms agree on installs and revenue. Free first review.",
  },

  servicesLink: "See the tracking & attribution audit, with case studies",
  footerLabel: "App tracking",

  hero: {
    eyebrow: "Mobile app tracking, attribution & revenue analytics",
    h1: "Can you trust your app’s numbers before you scale the budget?",
    lede:
      "Installs, purchases and revenue often tell a different story in your app, your analytics and each ad platform. I find where they disagree, explain what that costs you in decisions, and fix it together with your developers.",
    ctaPrimary: "Request a free tracking review",
    ctaSecondary: "Message me on WhatsApp",
    statsLabel: "From a recent project: ride-hailing app, Kuwait, December 2026",
    stats: [
      { value: "11% → 55%", label: "of installs attributed to paid campaigns" },
      { value: "0 → 5", label: "ad platforms receiving a paid-ride event" },
      { value: "503 → 70,834", label: "events reaching TikTok from AppsFlyer" },
    ],
    statsLink: "See the screenshots and what is still open",
    trust: [
      "Hands-on with AppsFlyer, SKAdNetwork, Meta, Google Ads, TikTok, Snapchat, X and Apple Ads",
      "Works alongside your developers",
      "No admin access needed to start",
    ],
  },

  signs: {
    h2: "Does any of this sound familiar?",
    items: [
      "Meta or TikTok reports more purchases than your own backend.",
      "Installs keep growing, but revenue and paying users don’t.",
      "Most installs show up as organic, even while you run paid campaigns.",
      "Your analytics shows revenue that doesn’t match what finance sees.",
      "Reported conversions dropped after an app update and nobody knows why.",
      "Your ad platforms optimise for installs because they never see a purchase.",
      "Trials, renewals, refunds or split payments are counted in ways nobody can explain.",
    ],
    note:
      "Some difference between platforms is normal: each one attributes in its own way. The real question is whether you know why the numbers differ, and whether the gap changes the decision you’re about to make.",
  },

  cost: {
    h2: "What unreliable measurement can cost you",
    intro: "Not every discrepancy costs money. But when data is wrong in a consistent direction, decisions follow it.",
    items: [
      {
        h3: "Budget goes to the wrong channel",
        text: "If a channel is credited with purchases it didn’t drive, or never credited for ones it did, you scale and cut according to the report, not reality.",
      },
      {
        h3: "Ad platforms learn the wrong goal",
        text: "Without a purchase signal, campaigns find people who install or click, not people who pay.",
      },
      {
        h3: "Revenue is overstated or understated",
        text: "Duplicate events, wrong values, trials counted as purchases, or gross booking value reported as revenue all distort return on ad spend.",
      },
      {
        h3: "Acquisition cost is miscalculated",
        text: "Cost per booking, per payment and per paying customer are three different numbers. Using the wrong one hides what a customer really costs.",
      },
      {
        h3: "The team stops trusting the reports",
        text: "When nobody believes the dashboard, decisions slow down or go back to opinion.",
      },
    ],
  },

  proof: {
    h2: "Work on real apps, with the evidence",
    intro:
      "Two projects, described with the evidence I have. Client names are withheld until each client confirms. Every claim has a screenshot or document behind it, and I say what is still open.",
    labels: {
      found: "What the audit found",
      did: "What I did",
      evidence: "Before and after",
      results: "Verified results",
      open: "Still open, and what these numbers don’t show",
      role: "My role",
      before: "Before",
      after: "After",
      enlarge: "Open full size",
      imageNote: "Screenshots are copies from the ad platforms with client identifiers removed. Interface text is in English.",
    },
    cases: [
      {
        id: "ride-hailing-kuwait",
        tag: "Ride-hailing app · Kuwait",
        h3: "Ad platforms couldn’t see a single paid ride. Two weeks later, they could.",
        meta: "4–17 December 2026 · iOS and Android · AppsFlyer, SKAdNetwork 4.0, Meta, Google Ads, TikTok, Snapchat, X, Apple Ads",
        intro:
          "I took over paid acquisition from a previous media buyer. Before changing anything, I ran a read-only audit of AppsFlyer and every ad account.",
        found: [
          "Ad platforms received app opens and registrations only, never a paid ride. Campaigns could not optimise for the action that earns money.",
          "89% of installs were recorded as organic at handover.",
          "TikTok showed zero conversions: the iOS app read events from the TikTok SDK, which received nothing, while 503 events from AppsFlyer were ignored.",
          "Revenue in AppsFlyer was far above the real ride revenue, because wallet top-ups and ride requests were also carrying revenue values.",
          "Google Ads had no working iOS goal: the only primary purchase action never fired.",
        ],
        did: [
          "Re-saved all 10 AppsFlyer integrations (iOS and Android for Meta, Google, TikTok, Snapchat and X), so each platform now receives registration, ride request and paid ride for users from all sources, with values. Revenue is sent only on the purchase event.",
          "Rebuilt the SKAdNetwork 4.0 conversion schema from scratch around the real funnel and real ride revenue, and imported it into TikTok and Snapchat by hand.",
          "Switched TikTok iOS from the SDK source to the measurement partner, so AppsFlyer events reach Ads Manager.",
          "Made the right Google Ads actions primary, with registration and ride request counted once per user.",
          "Then launched one campaign per funnel step on each platform, so every step has its own cost.",
        ],
        evidence: [
          {
            id: "tiktok",
            h4: "TikTok: from ignoring AppsFlyer to receiving its events",
            before: {
              image: "tiktok-before",
              alt: "TikTok Events Manager before the fix. The iOS data source shows 503 events from the measurement partner and 0 from the SDK it was reading.",
              caption: "Before (handover, December 2026): the iOS source read the TikTok SDK, which sent 0 events, and ignored AppsFlyer’s 503.",
            },
            after: {
              image: "tiktok-after",
              alt: "TikTok Events Manager after the fix. The iOS data source shows 70,834 events from the measurement partner.",
              caption: "After (17 December 2026): the iOS source reads AppsFlyer and shows 70,834 events.",
            },
            note: "This counts signal reaching TikTok, not sales. The time window of each capture is the Events Manager default view.",
          },
          {
            id: "postbacks",
            h4: "Meta: from opens and registrations to the full funnel",
            before: {
              image: "postbacks-before",
              alt: "AppsFlyer Meta integration before the fix: two events, app opened and registration, sent for this partner’s users only, with no values and no revenue.",
              caption: "Before: two events, for Meta’s own users only, with no values and no revenue.",
            },
            after: {
              image: "postbacks-after",
              alt: "AppsFlyer Meta integration after the fix: app opened, registration, purchase and ride request, sent for all media sources, with values and revenue on purchase.",
              caption: "After: opens, registrations, ride requests and purchases, for users from all sources, with revenue on purchase only.",
            },
            note: "AppsFlyer configuration screens, shown before and after my changes.",
          },
          {
            id: "volume",
            h4: "Meta: event volume the day the postbacks were corrected",
            before: {
              image: "volume-before",
              alt: "Meta Events Manager for the app, 6 November to 4 December 2026. Activity is flat near zero for almost four weeks with a short spike at the end.",
              caption: "Before (6 November–4 December): flat for almost four weeks, with a short spike at the end.",
            },
            after: {
              image: "volume-after",
              alt: "Meta Events Manager for the app, 20 November to 17 December 2026. From 6 December, daily activity rises to between roughly 1,000 and 4,400 events.",
              caption: "After (20 November–17 December): roughly 1,000 to 4,400 events a day from 6 December.",
            },
            note: "6 December is the day the postbacks were corrected. Campaign traffic also grew over the same period, so volume reflects both.",
          },
        ],
        results: [
          { value: "11% → 55%", label: "Installs attributed to paid sources: handover vs the last 7 days to 17 December (2,544 of 4,597)" },
          { value: "0 → 5", label: "Platforms receiving a paid-ride event: Meta, Google, TikTok, Snapchat and X" },
          { value: "144", label: "Paid rides traceable to the campaign that brought them, last 7 days to 17 December" },
          { value: "503 → 70,834", label: "TikTok iOS events reaching Ads Manager from AppsFlyer" },
        ],
        open: [
          "The app’s AppsFlyer SDK needs updating: only the newest app version reports well and Android sends very little. That is a developer task.",
          "Ride requests and wallet top-ups still carry revenue values inside the app. Fixing that needs an app release.",
          "Re-engagement attribution is switched off, so retargeting results are under-reported.",
          "This covers two weeks. Paid share rose partly because spend and campaigns increased. The tracking work made that traffic visible and attributable.",
        ],
        role: "Audit, measurement design, AppsFlyer and ad-platform configuration, and campaign build. App code changes sit with the client’s developers.",
      },
      {
        id: "services-marketplace-australia",
        tag: "Services marketplace app · Australia",
        h3: "Building the measurement layer before spending the first dollar.",
        meta: "November–December 2026 · iOS and Android (Flutter) · AppsFlyer, Google Tag Manager, GA4, Google Ads, Meta",
        intro:
          "A two-sided task marketplace with provider subscriptions and split task payments. On day one I audited the codebase (703 Dart files, about 94,600 lines) before any ad budget went live.",
        found: [
          "The Meta SDK was installed but switched off, and its event service was commented out after it caused an iOS crash. Meta could see an install and nothing after it.",
          "No analytics SDK and no mobile measurement partner, so nothing unified attribution across Google, Meta and organic.",
          "Only 2 SKAdNetwork IDs were registered, so most ad networks could not receive an iOS attribution postback.",
          "No crash reporting, and production logging was silenced.",
          "No conversion tracking on the service landing page either: its Tag Manager container had never been built.",
        ],
        did: [
          "Designed one event taxonomy of 40+ events across the client funnel, the provider funnel and shared growth loops, each marked primary or secondary so developers knew what to wire first and what should feed ad platforms.",
          "Compared AppsFlyer with Branch and selected AppsFlyer as the system of record for in-app events and install attribution.",
          "Built the Tag Manager container for the service landing page from an empty, unpublished state to a published version with 8 tags, 2 triggers and 7 variables (GA4, Google Ads conversions, Meta Pixel and Conversions API), verified firing live.",
          "Launched the first campaigns only afterwards, so the new tracking had real traffic to prove itself against.",
        ],
        evidence: [
          {
            id: "meta-events",
            h4: "Meta: events arriving from AppsFlyer",
            before: {
              image: "marketplace-meta-before",
              alt: "Meta Events Manager for the app, 9 to 14 November 2026. Purchase, complete registration and app activation from the measurement partner all show zero events and no recent activity.",
              caption: "Before (9–14 November): zero events from the measurement partner for purchase, registration and app activation.",
            },
            after: {
              image: "marketplace-meta-after",
              alt: "Meta Events Manager for the app, 23 November to 6 December 2026. The measurement partner has delivered 52 app activation, 3 purchase and 1 complete registration events, and 211 app installs.",
              caption: "After (23 November–6 December): 52 app activation, 3 purchase and 1 registration events from AppsFlyer, plus 211 installs.",
            },
            note: "Different date windows, and very small volumes. The last events arrived 9 to 13 days before this capture, as no campaign was driving them yet. It shows the connection works, not campaign results.",
          },
          {
            id: "af-events",
            h4: "AppsFlyer: in-app events and sources appearing",
            before: {
              image: "marketplace-appsflyer-before",
              alt: "AppsFlyer dashboard for 7 to 13 November 2026. The assisted installs per media source panel says no results found, and the top events panel shows an error instead of data.",
              caption: "Before (7–13 November): no installs by source, and the top-events panel returns an error instead of events.",
            },
            after: {
              image: "marketplace-appsflyer-events",
              alt: "AppsFlyer dashboard for 7 November to 6 December 2026. Installs per media source list organic, Google Ads and Facebook Ads, and the top events panel lists in-app events such as tasks browsed, task viewed and offer viewed with counts.",
              caption: "After (7 November–6 December): installs split by source, and the in-app events from the taxonomy arriving with counts.",
            },
            note: "The window is longer after than before, and the events include test traffic. It shows the event mapping is live, not how well the app performs.",
          },
          {
            id: "appsflyer-live",
            h4: "AppsFlyer attributing installs",
            single: {
              image: "appsflyer-live",
              alt: "AppsFlyer overview for 30 November to 6 December 2026 showing 64 attributed installs, of which 16 non-organic and 48 organic. The cost figures and app icons are blanked out. ROAS shows no data yet.",
              caption: "AppsFlyer overview, 30 November–6 December 2026: 64 attributed installs (16 non-organic, 48 organic). Revenue-based ROAS isn’t reporting yet.",
            },
            note: "Early evidence only: it shows installs are being attributed, not purchase or subscription results. Cost figures are hidden.",
          },
          {
            id: "af-sources",
            h4: "AppsFlyer: installs by source",
            single: {
              image: "marketplace-appsflyer-sources",
              alt: "AppsFlyer table for 30 November to 6 December 2026 listing media sources: organic with 48 installs, Google Ads with 14 and Facebook Ads with 2, 64 in total, alongside impressions, clicks and click-through rate.",
              caption: "Last 7 days to 6 December 2026: 48 organic, 14 from Google Ads and 2 from Facebook Ads (64 installs).",
            },
            note: "Impressions and clicks come from the ad networks. Spend and cost columns are not shown.",
          },
        ],
        results: [
          { value: "40+", label: "Events defined in one taxonomy, prioritised for developers" },
          { value: "8 / 2 / 7", label: "Tags, triggers and variables in the published landing-page container, verified firing live" },
          { value: "64", label: "Installs attributed in AppsFlyer, 30 November–6 December 2026" },
        ],
        open: [
          "When I captured this, in-app purchase and subscription events reaching the ad platforms were not yet confirmed. I don’t claim revenue results here.",
          "Meta has received only small volumes of events from AppsFlyer so far, so optimising campaigns on purchase events is untested.",
          "The page covers the first weeks. It is a foundation case study, not a performance one.",
        ],
        role: "Performance marketing and app growth specialist, part-time and remote. I designed the audit, taxonomy and measurement-partner choice and built the landing-page tracking. App changes were made with the client’s developers.",
      },
    ],
    midCta: "Want this kind of check on your app?",
  },

  services: {
    h2: "How we can work together",
    intro: "Most people start with the free review. Each step is optional, and scope is agreed before any paid work begins.",
    items: [
      {
        h3: "Free preliminary review",
        text: "A first look at your app’s measurement risks, based on public information and a short conversation. No access needed.",
      },
      {
        h3: "Deep tracking audit",
        text: "A paid, access-based investigation: event and parameter validation, revenue reconciliation against your backend, partner and ad-platform configuration, duplicates and gaps. You get a prioritised action plan, developer documentation and a plain-language summary for stakeholders.",
      },
      {
        h3: "Implementation and fixes",
        text: "A fixed-scope project to set up or correct what the audit found, with testing and handover. Where app code changes are needed, I write the spec and work with your developers.",
      },
      {
        h3: "Ongoing monitoring",
        text: "Monthly health checks, revenue reconciliation and validation after app releases, so tracking doesn’t quietly break again.",
      },
    ],
    note: "Scope depends on your app and the tools you already use. You never need every platform.",
  },

  review: {
    h2: "What the free review is",
    lead: "A short, personal look at your app’s tracking. It is not an automated scan and not a full audit.",
    includesH: "What you get",
    includes: [
      "A clear picture of your business model and where revenue comes from",
      "The events that matter most to validate first",
      "Three measurement risks specific to your setup that are worth investigating",
      "Questions to put to your developers or ad platforms",
      "An honest view on whether a deeper audit is justified. If it isn’t, I’ll say so.",
    ],
    provideH: "What I need from you",
    provide: [
      "Your App Store or Google Play link",
      "What you sell and how people pay",
      "Which analytics and ad platforms you use",
      "Optional: a couple of aggregate numbers, such as last month’s purchases in your backend and in Meta",
    ],
    noAccessH: "What I won’t ask for",
    noAccess:
      "Passwords, admin access or customer-level data. If a deeper step needs access, I’ll explain why and ask for the minimum, read-only where possible.",
    nextH: "What happens after you send the form",
    next: [
      { title: "I look at your app.", text: "I review what is public and what you shared." },
      { title: "We talk.", text: "I reply to arrange a short call, with screen sharing if useful." },
      { title: "You get a recommendation.", text: "Initial observations and a clear next step, which may be no further work." },
    ],
  },

  devs: {
    h2: "Working with your developers",
    text:
      "I don’t replace your developers. I write the measurement plan, event names, parameters and test cases, review what has been built, and validate the result against your backend. App changes are made by your team or your software partner, and I coordinate with them. iOS and Android are both covered.",
  },

  faq: {
    h2: "Questions people ask",
    items: [
      {
        q: "We already have Firebase or another analytics SDK. Why an audit?",
        a: "An installed SDK isn’t the same as correct data. Events can fire twice, carry wrong values or be missing for part of the journey. An audit checks what is actually being recorded.",
      },
      {
        q: "Our developers already implemented tracking.",
        a: "That’s common, and usually fine. Developers build what was specified. The gaps tend to be in what was never specified, such as refunds, renewals and split payments, or in how ad platforms receive the events.",
      },
      {
        q: "Our campaigns perform well. Why review tracking?",
        a: "Good reported performance can still rest on a partial picture. Checking before you scale is cheaper than finding a gap afterwards.",
      },
      {
        q: "Why do ad platforms report different numbers?",
        a: "Each uses its own attribution windows, models and privacy limits, such as iOS consent and SKAdNetwork, so some difference is normal. I look for differences that can’t be explained that way.",
      },
      {
        q: "Can you find problems without access to our accounts?",
        a: "Some risks, yes: from the app, its business model and a conversation. Confirming them takes data, and at that point I explain what access I need and keep it minimal.",
      },
      {
        q: "Do you need our source code?",
        a: "Not for the free review. For implementation I normally work with a developer on your side rather than needing full repository access.",
      },
      {
        q: "Do we need AppsFlyer or Adjust?",
        a: "Not necessarily. It depends on how many channels you run and whether you need unified attribution. My published work uses AppsFlyer. If you use Adjust, Firebase or Mixpanel, tell me and I’ll say honestly whether I’m the right fit.",
      },
      {
        q: "Can you help with subscriptions and revenue accuracy?",
        a: "Yes, revenue correctness is a core part of the work. My published example is correcting ride revenue. Subscription, trial and split-payment setups are scoped to your app.",
      },
      {
        q: "How long does implementation take?",
        a: "It depends on app complexity and how fast your developers can release. I give an estimate after the audit, not before. For reference, the ride-hailing measurement rebuild was configured in the first week; app-side fixes depend on release cycles.",
      },
      {
        q: "Can you monitor tracking after it’s fixed?",
        a: "Yes. A monthly service checks event health, reconciles revenue and validates tracking after each release.",
      },
      {
        q: "What if our tracking is already correct?",
        a: "Then I’ll tell you. A review that finds nothing is still useful: you’ll know which numbers you can rely on.",
      },
    ],
  },

  about: {
    h2: "Who you’d be working with",
    text:
      "I’m Faris Sallam, an independent specialist in mobile app growth and measurement, working with app teams in the Gulf, Egypt and beyond. I started in pharmacy, moved into performance marketing, and now spend most of my time where marketing meets data: events, attribution and revenue reporting.",
    link: "More about me",
  },

  form: {
    h2: "Request your free tracking review",
    intro: "Tell me about your app. Only a few fields are required.",
    labels: {
      name: "Your name",
      email: "Work email",
      app: "App name",
      link: "App Store, Google Play or website link",
      tools: "Analytics and ad tools you use",
      country: "Country",
      whatsapp: "WhatsApp number",
      message: "What worries you about your tracking?",
    },
    help: {
      tools: "For example: AppsFlyer, Firebase, GA4, Meta, TikTok",
      message: "For example: purchases in Meta don’t match our backend, or paid installs look too low.",
      whatsapp: "Include the country code, if you’d like a reply there.",
    },
    optional: "optional",
    submit: "Request my free review",
    pending: "Sending…",
    success: "Thanks, I’ve got your request. I’ll look at your app and reply to arrange a short call.",
    failure: "Your request couldn’t be sent. Please try again, or message me on WhatsApp.",
    required: "Please fill out this field.",
    invalidEmail: "Enter a valid email address.",
    invalidLink: "Enter a valid web address.",
    invalidPhone: "Enter a valid phone number.",
    tooLong: "This is too long. Please shorten it.",
    // OWNER REVIEW: must match the real delivery integration and your analytics setup.
    privacy:
      "I use your details only to reply to your request. I also save the campaign link that brought you here, to learn which messages work. I never need passwords or customer data.",
    whatsappText: "Prefer to talk first? Message me on WhatsApp",
  },

  closing: {
    h2: "Find out which numbers you can rely on",
    text: "A short conversation is enough to tell whether your tracking deserves a deeper look.",
    cta: "Request a free tracking review",
  },

  whatsappMessage:
    "Hi Faris, I’m interested in a mobile app tracking review for my app. I’d like to understand whether our tracking and attribution setup is working correctly.",

  // JSON-LD / schema text
  serviceType: "Mobile app tracking and attribution audit",
};
