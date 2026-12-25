// @ts-check
/** English launch copy. Edit here; the build validates the structure (see content/schema.mjs). */

import { trackingEn } from "./tracking.en.mjs";

/** @type {import("./schema.mjs").LangContent} */
export const en = {
  lang: "en",

  ui: {
    skip: "Skip to content",
    menu: "Menu",
    mainNav: "Main",
    socialNav: "Social media",
    footerNav: "Footer",
    nav: { home: "Home", services: "Services", articles: "Articles", about: "About", contact: "Contact" },
    switchLabel: "العربية",
    switchName: "Switch to Arabic",
    ctaMain: "Discuss your app’s growth",
    ctaServices: "Explore services",
    footerTagline: "Faris Sallam — Independent mobile app growth consultant.",
    copyrightName: "Faris Sallam",
    avatarAlt: "Illustrated portrait of Faris Sallam",
    linkedin: "LinkedIn",
    whatsapp: "WhatsApp",
    breadcrumb: "Breadcrumb",
    by: "By",
    toc: "In this guide",
    furtherReading: "Further reading",
    otherWays: "Other ways to reach me",
    booking: "Book a call",
    notFound: {
      h1: "Page not found",
      body: "This page may have moved. Go back to the homepage or browse the app marketing articles.",
      home: "Back to home",
      articles: "Browse articles",
    },
  },

  pages: {
    tracking: trackingEn,
    home: {
      meta: {
        title: "Faris Sallam | Independent Mobile App Growth Consultant",
        description:
          "Work with Faris Sallam on mobile app growth, paid user acquisition, and measurement. Get a clearer view of where growth stalls and what to test next.",
      },
      h1: "Mobile App Growth Consultant for App Teams",
      hero:
        "I’m Faris Sallam. I help app founders and teams figure out where growth is getting stuck, improve how they acquire users, and measure what happens after the install.",
      help: {
        h2: "Where I can help",
        items: [
          {
            id: "audit",
            h3: "App growth audit",
            text: "Find where users drop off across the journey, from the first ad or store visit to the action that matters inside the app. Leave with a prioritized list of what to fix and test.",
          },
          {
            id: "paid-acquisition",
            h3: "Paid user acquisition",
            text: "Give each campaign a clear goal, build a plan for testing creative and audiences, and use post-install results to decide what deserves more budget.",
          },
          {
            id: "tracking-attribution",
            h3: "Tracking and attribution",
            text: "Review whether the events and reports you use can answer the decisions you need to make. Define what to measure and turn measurement gaps into a practical implementation checklist.",
          },
        ],
      },
      process: {
        h2: "How we work together",
        steps: [
          { title: "Understand the starting point.", text: "We look at your product stage, audience, conversion journey, and the data you already have." },
          { title: "Choose the first problems to solve.", text: "We agree on the bottlenecks worth fixing and the metrics that will tell us whether a change helped." },
          { title: "Turn the findings into action.", text: "You get a plan your team can use, with clear priorities and a way to evaluate the next round of work." },
        ],
      },
      guides: {
        h2: "Read the app growth guides",
        text: "Start with a practical framework for mobile app marketing, from choosing your goal to deciding when a campaign is ready to scale.",
        linkLabel: "Read the mobile app marketing strategy guide",
        article: "mobile-app-marketing-strategy",
      },
      closing: {
        h2: "Let’s talk about your app",
        text: "Share a link to your app, what you’re working toward, and where you feel stuck. That gives us a useful starting point for the conversation.",
      },
    },

    services: {
      meta: {
        title: "Mobile App Marketing Services | Faris Sallam",
        description:
          "Explore app growth audits, paid user acquisition consulting, and tracking and attribution reviews for mobile app founders and teams.",
      },
      h1: "Mobile App Marketing Services",
      intro:
        "Get help with the growth decisions in front of your team. We can start with a review of the full journey or focus on a specific problem in acquisition or measurement. The scope depends on your product stage, the data available, and what your team needs to decide next.",
      items: [
        {
          id: "audit",
          h2: "App growth audit",
          when: { label: "When it helps", text: "You have several ideas for improving growth and need to know which one to tackle first." },
          review: { label: "What we review", text: "Your acquisition sources, store journey, onboarding, meaningful in-app actions, and the reporting you use to connect them." },
          get: { label: "What you get", text: "A summary of the main bottlenecks, a prioritized action plan, and a measurement plan for the first experiments." },
        },
        {
          id: "paid-acquisition",
          h2: "Paid user acquisition",
          when: { label: "When it helps", text: "You’re preparing to launch campaigns, testing channels, or trying to work out why current spend is failing to bring the users you want." },
          review: { label: "What we review", text: "Campaign objectives, creative angles, audiences, budget allocation, and the actions people take after installing." },
          get: { label: "What you get", text: "A testing plan with hypotheses, creative directions, success metrics, and criteria for deciding what to iterate, pause, or scale." },
        },
        {
          id: "tracking-attribution",
          h2: "Tracking and attribution",
          when: { label: "When it helps", text: "Your ad platforms, analytics, and product reports give different answers, or you’re unsure which events should guide campaign decisions." },
          review: { label: "What we review", text: "Event definitions, the reporting journey from acquisition to activation, and the gaps that affect decisions." },
          get: { label: "What you get", text: "A prioritized tracking checklist, guidance for the team implementing it, and a validation plan to check whether the data answers your questions." },
        },
      ],
      bring: {
        h2: "What to bring to the first conversation",
        text: "An app or store link, the outcome you want to improve, and a short description of the problem are enough to start. If the app is still in development, share the intended audience and what a successful launch would look like.",
      },
    },

    articlesIndex: {
      meta: {
        title: "Mobile App Marketing Articles | Faris Sallam",
        description: "Practical articles on mobile app marketing strategy, user acquisition, and measurement for app founders and teams.",
      },
      h1: "Mobile App Marketing Articles",
      intro:
        "Practical guides for app teams deciding what to improve next, from acquiring the right users to measuring what they do after installing.",
      cardCta: "Read the guide",
    },

    about: {
      meta: {
        title: "About Faris Sallam | Mobile App Growth Consultant",
        description: "Meet Faris Sallam and learn how he approaches app growth, paid acquisition, and measurement for mobile app teams.",
      },
      h1: "About Faris Sallam",
      lead:
        "I’m an independent mobile app growth consultant. My work focuses on connecting acquisition decisions with what users do after they install, so app teams can see which problems to tackle and which experiments are worth repeating.",
      sections: [
        {
          h2: "How I approach the work",
          text: "I start by understanding what the app needs to achieve and how the team measures progress today. Then I work through the journey from the first touchpoint to the in-app action that represents value. The goal is to give the team a clear next decision and a way to know if it worked.",
        },
        {
          h2: "Who I work with",
          text: "I work with app founders and teams preparing for a launch, improving an existing acquisition program, or trying to make sense of their tracking and reports. The right starting point depends on the product and the stage you’re in.",
        },
      ],
      secondaryLink: "Read the articles",
    },

    contact: {
      meta: {
        title: "Discuss Your App’s Growth | Faris Sallam",
        description: "Tell Faris Sallam about your app and the growth, acquisition, or measurement challenge you want to solve.",
      },
      h1: "Let’s talk about your app",
      intro:
        "Tell me what you’re building, what you want to improve, and where you’re stuck. A short note and a link are enough to start.",
      labels: {
        name: "Your name",
        email: "Email",
        link: "App or website link",
        stage: "Product stage",
        message: "What would you like to improve?",
        messageHelp: "For example, improve install quality, plan paid acquisition, or fix a measurement gap.",
      },
      optional: "optional",
      stages: { preLaunch: "Pre-launch", live: "Live", scaling: "Scaling", other: "Other" },
      submit: "Send inquiry",
      pending: "Sending…",
      success: "Your message was sent. Thanks for sharing what you’re working on.",
      failure: "Your message couldn’t be sent. Please try again.",
      required: "Please fill out this field.",
      invalidEmail: "Enter a valid email address.",
      invalidLink: "Enter a valid web address.",
      tooLong: "This is too long. Please shorten it.",
      // OWNER REVIEW: this line is not part of the supplied copy. It must describe the real delivery integration.
      dataNote: "Your details are sent to Faris and used only to reply to your inquiry.",
    },
  },
};
