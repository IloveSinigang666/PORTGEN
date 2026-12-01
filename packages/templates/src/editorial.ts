import { createSection, PALETTES, PortfolioDocument } from "@pf/schema";
import { motion } from "./util";

/**
 * "Editorial" (plan §14): dark, serif display, bold. Shows off the full-bleed
 * hero, bento project grid, scroll-driven theme morph, tilt cards and the
 * name-mask intro.
 */
export const editorialTemplate: PortfolioDocument = PortfolioDocument.parse({
  version: 1,
  meta: {
    name: "Mara Lindqvist",
    role: "Design Engineer",
    tagline: "Interfaces with a point of view.",
    location: "Stockholm, Sweden",
    email: "mara@example.com",
    socials: [
      { label: "GitHub", url: "https://github.com/mara-l" },
      { label: "Dribbble", url: "https://dribbble.com/mara" },
    ],
    seo: {
      title: "Mara Lindqvist — Design Engineer",
      description: "Portfolio of Mara Lindqvist, a design engineer crafting opinionated interfaces.",
    },
  },
  theme: {
    mode: "dark",
    colors: PALETTES.find((palette) => palette.id === "midnight")!.colors,
    fonts: { display: "fraunces", body: "inter", mono: "jetbrains" },
    radius: 4,
    space: "airy",
    maxWidth: 1200,
    headingScale: 1.15,
  },
  motion: { intensity: "bold", easing: "expo-out", respectReducedMotion: true, replayOnNavigate: true },
  intro: {
    enabled: true,
    preset: "name-mask",
    minDuration: 1800,
    maxDuration: 3200,
    waitForAssets: true,
    show: "session",
    skippable: true,
    background: "theme",
  },
  effects: {
    quality: "full",
    maxConcurrent: 2,
    respectReducedMotion: true,
    items: [
      {
        id: "hero",
        effect: "tilt-cards",
        target: "cards",
        options: { strength: 10 },
      },
    ],
  },
  sections: [
    {
      ...createSection("hero"),
      layout: "full-bleed",
      motions: [
        motion("line-mask", "headline", { trigger: "load", duration: 1000 }),
        motion("fade-up", "subhead", { trigger: "load", delay: 300, duration: 900 }),
        motion("fade-in", "cta", { trigger: "load", delay: 500, duration: 900 }),
      ],
      content: {
        eyebrow: "Design engineer · Stockholm",
        headline: "Interfaces with a point of view.",
        subhead:
          "I design in the browser and engineer in the design file. Twelve years of shipping products where the details ARE the product.",
        ctas: [{ label: "Selected work", href: "#projects" }],
        background: "noise",
      },
    },
    {
      ...createSection("about"),
      layout: "two-col",
      motions: [motion("clip-wipe", "heading"), motion("fade-in", "body")],
      themeOverride: {
        accent: "#22d3ee",
        accent2: "#7c5cff",
      },
      content: {
        heading: "A short manifesto",
        body: "Most software is afraid to have opinions. I'm not.\n\nI work at the seam where design systems meet production code — building teams' *taste* into components, motion and typography.\n\n- Twelve years, four startups, two design systems\n- Ex-agency, in-house ever since\n- Typography nerd, motion heretic",
        highlights: [],
        stats: [],
      },
    },
    {
      ...createSection("projects"),
      layout: "bento",
      motions: [motion("fade-up", "heading"), motion("scale-in", "card")],
      content: {
        heading: "Selected work",
        items: [
          {
            title: "Nord — brand system",
            description:
              "A 400-component design system with motion tokens baked in. Adopted by 9 product teams.",
            image: "https://picsum.photos/seed/pf-nord/960/600",
            tags: ["Design system", "Motion"],
            links: [{ label: "Case study", href: "https://example.com/nord" }],
            featured: true,
          },
          {
            title: "Fika — order flow",
            description: "Checkout redesign: 31% fewer abandoned carts.",
            tags: ["Product", "React"],
          },
          {
            title: "Atlas — maps",
            description: "Vector map styling for a logistics platform.",
            tags: ["SVG", "WebGL"],
            links: [{ label: "Live", href: "https://example.com/atlas" }],
          },
          {
            title: "Kiosk — hardware UI",
            description: "Retail interface for 2,400 stores.",
            tags: ["Embedded", "React"],
          },
        ],
      },
    },
    {
      ...createSection("experience"),
      layout: "timeline",
      motions: [motion("fade-up", "heading"), motion("fade-left", "item")],
      content: {
        heading: "Trajectory",
        items: [
          {
            role: "Principal Design Engineer",
            org: "Nord",
            start: "2021",
            end: "Present",
            bullets: ["Design system org-wide; motion language shipped to 9 teams."],
          },
          {
            role: "Senior Product Designer",
            org: "Fika",
            start: "2018",
            end: "2021",
            summary: "Owned end-to-end product design with a side of frontend.",
          },
        ],
      },
    },
    {
      ...createSection("contact"),
      layout: "split",
      motions: [motion("fade-up", "heading"), motion("underline-draw", "email", { duration: 900 })],
      content: {
        heading: "Say hej",
        blurb: "Open to principal roles and tasteful freelance.",
        email: "mara@example.com",
        socials: [
          { label: "GitHub", url: "https://github.com/mara-l" },
          { label: "Dribbble", url: "https://dribbble.com/mara" },
        ],
      },
    },
  ],
});
