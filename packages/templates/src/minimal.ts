import { createSection, PALETTES, PortfolioDocument } from "@pf/schema";
import { motion } from "./util";

/**
 * "Minimal" starter (plan §14): light, restrained, no intro. Shows
 * typography, the grid, and quiet entrance motion — the template that has to
 * look good for people who think animations are a gimmick.
 *
 * Built on `createSection` so ids, defaults and types stay in sync with the
 * schema; content is overridden per field.
 */
export const minimalTemplate: PortfolioDocument = PortfolioDocument.parse({
  version: 1,
  meta: {
    name: "Ada Okafor",
    role: "Product Engineer",
    tagline: "I turn rough product ideas into shipped interfaces.",
    location: "Lagos, Nigeria",
    email: "ada@example.com",
    socials: [
      { label: "GitHub", url: "https://github.com/ada-okafor" },
      { label: "LinkedIn", url: "https://linkedin.com/in/ada-okafor" },
    ],
    seo: {
      title: "Ada Okafor — Product Engineer",
      description: "Portfolio of Ada Okafor, a product engineer building calm, fast interfaces.",
    },
  },
  theme: {
    mode: "light",
    colors: PALETTES.find((palette) => palette.id === "paper")!.colors,
    fonts: { display: "space", body: "dm", mono: "jetbrains" },
    radius: 10,
    space: "airy",
    maxWidth: 1080,
    headingScale: 1,
  },
  motion: { intensity: "subtle", easing: "expo-out", respectReducedMotion: true, replayOnNavigate: true },
  intro: {
    enabled: false,
    preset: "minimal-fade",
    minDuration: 300,
    maxDuration: 800,
    waitForAssets: false,
    show: "session",
    skippable: true,
    background: "theme",
  },
  effects: { quality: "off", maxConcurrent: 2, respectReducedMotion: true, items: [] },
  sections: [
    {
      ...createSection("hero"),
      layout: "split-left",
      motions: [
        motion("fade-up", "headline", { trigger: "load", duration: 800 }),
        motion("fade-up", "subhead", { trigger: "load", delay: 140, duration: 800 }),
        motion("fade-in", "cta", { trigger: "load", delay: 280, duration: 800 }),
        motion("blur-in", "avatar", { trigger: "load", delay: 200, duration: 900 }),
      ],
      content: {
        eyebrow: "Available for new work",
        headline: "Calm interfaces, shipped fast.",
        subhead:
          "I'm a product engineer who lives in the messy middle between design and code — prototypes, design systems, and the last 10% that makes software feel finished.",
        ctas: [
          { label: "See selected work", href: "#projects" },
          { label: "Email me", href: "mailto:ada@example.com" },
        ],
        background: "grid",
      },
    },
    {
      ...createSection("about"),
      layout: "split",
      motions: [
        motion("fade-up", "heading"),
        motion("fade-in", "body", { delay: 120 }),
        motion("stats-stagger", "stat"),
      ],
      content: {
        heading: "About",
        body: "For the last six years I've worked with small teams turning ideas into products — most recently a logistics platform used by 40k drivers a day.\n\nI care about **fast software**, honest loading states, and interfaces that don't need a manual. This page was built with the tool you're using right now: every animation on it is a preset, and the code exports as plain HTML.\n\n- Product engineering in React & TypeScript\n- Design systems and component libraries\n- Performance work that shows up in the field, not just Lighthouse",
        highlights: [
          "6+ years shipping products",
          "Remote-friendly, overlapping EU hours",
          "Writes about interfaces occasionally",
        ],
        stats: [
          { label: "Projects shipped", value: 40, prefix: "", suffix: "+", decimals: 0 },
          { label: "Years building", value: 6, prefix: "", suffix: "", decimals: 0 },
          { label: "p75 latency cut", value: 62, prefix: "", suffix: "%", decimals: 0 },
        ],
      },
    },
    {
      ...createSection("projects"),
      layout: "grid-2",
      motions: [
        motion("fade-up", "heading"),
        motion("fade-up", "card"),
      ],
      content: {
        heading: "Selected work",
        items: [
          {
            title: "Relay — driver logistics",
            description:
              "Realtime dispatch board for a fleet of 40k drivers. Cut average assignment time from 90s to 11s.",
            image: "https://picsum.photos/seed/pf-relay/960/600",
            tags: ["React", "WebSockets", "Maps"],
            links: [{ label: "Case study", href: "https://example.com/relay" }],
            featured: true,
          },
          {
            title: "Ledger UI kit",
            description:
              "An open-source component library for finance dashboards, used by 1,200+ teams.",
            image: "https://picsum.photos/seed/pf-ledger/960/600",
            tags: ["TypeScript", "Design system"],
            links: [{ label: "GitHub", href: "https://github.com/ada-okafor/ledger" }],
          },
          {
            title: "Fieldnotes",
            description: "Offline-first research app for ecologists working without signal.",
            tags: ["PWA", "IndexedDB", "Sync"],
          },
          {
            title: "Typecast",
            description: "A tiny variable-font playground that ships as a single HTML file.",
            tags: ["CSS", "Typography"],
            links: [{ label: "Try it", href: "https://example.com/typecast" }],
          },
        ],
      },
    },
    {
      ...createSection("experience"),
      layout: "compact",
      motions: [motion("fade-up", "heading"), motion("fade-up", "item")],
      content: {
        heading: "Experience",
        items: [
          {
            role: "Senior Product Engineer",
            org: "Relay",
            start: "2022",
            end: "Present",
            bullets: [
              "Owned the dispatch board end to end, from prototype to production.",
              "Led the migration to server components; p75 interaction latency down 62%.",
            ],
          },
          {
            role: "Product Engineer",
            org: "Fieldbase",
            start: "2019",
            end: "2022",
            bullets: ["Built the offline sync engine behind the research product."],
          },
        ],
      },
    },
    {
      ...createSection("contact"),
      layout: "centered",
      motions: [motion("fade-up", "heading"), motion("fade-in", "email", { delay: 150 })],
      content: {
        heading: "Let's work together",
        blurb: "The fastest way to reach me is email — I reply within a day.",
        email: "ada@example.com",
        socials: [
          { label: "GitHub", url: "https://github.com/ada-okafor" },
          { label: "LinkedIn", url: "https://linkedin.com/in/ada-okafor" },
        ],
      },
    },
  ],
});
