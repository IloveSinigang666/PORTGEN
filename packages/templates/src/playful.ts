import { createSection, PALETTES, PortfolioDocument } from "@pf/schema";
import { motion } from "./util";

/**
 * "Playful" (plan §14): light, saturated accents, rounded. Shows off the
 * centered hero, masonry grid, wave/stagger text, cursor trail and a shader
 * gradient behind the hero.
 */
export const playfulTemplate: PortfolioDocument = PortfolioDocument.parse({
  version: 1,
  meta: {
    name: "Jo Park",
    role: "Creative Developer",
    tagline: "Websites that feel like toys.",
    email: "jo@example.com",
    socials: [
      { label: "GitHub", url: "https://github.com/jo-park" },
      { label: "X", url: "https://x.com/jo_park" },
    ],
    seo: {
      title: "Jo Park — Creative Developer",
      description: "Portfolio of Jo Park, a creative developer building playful web experiences.",
    },
  },
  theme: {
    mode: "light",
    colors: PALETTES.find((palette) => palette.id === "ocean")!.colors,
    fonts: { display: "space", body: "dm", mono: "jetbrains" },
    radius: 24,
    space: "normal",
    maxWidth: 1040,
    headingScale: 1.05,
  },
  motion: { intensity: "bold", easing: "spring", respectReducedMotion: true, replayOnNavigate: true },
  intro: {
    enabled: true,
    preset: "counter-curtain",
    minDuration: 1400,
    maxDuration: 2600,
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
        effect: "shader-gradient-mesh",
        target: "section",
        options: { speed: 1.4 },
      },
      {
        id: "document",
        effect: "cursor-trail",
        target: "viewport",
        options: { length: 16 },
      },
    ],
  },
  sections: [
    {
      ...createSection("hero"),
      layout: "centered",
      motions: [
        motion("wave", "headline", { trigger: "load", duration: 1200 }),
        motion("fade-up", "subhead", { trigger: "load", delay: 350 }),
        motion("scale-in", "cta", { trigger: "load", delay: 550 }),
      ],
      content: {
        eyebrow: "Creative developer",
        headline: "Websites that feel like toys.",
        subhead:
          "I build interactive experiences, weird landing pages and delightful product moments. If it can be dragged, I've dragged it.",
        ctas: [
          { label: "Play with my work", href: "#projects" },
          { label: "Say hi", href: "mailto:jo@example.com" },
        ],
        background: "gradient",
      },
    },
    {
      ...createSection("about"),
      layout: "stacked",
      motions: [motion("split-stagger", "heading", { trigger: "scroll", stagger: 32 })],
      content: {
        heading: "Hi, I'm Jo",
        body: "Eight years of canvas experiments, shader doodles and shipping the un-shippable.\n\nPreviously at two studios; now freelancing for teams who want their product page to be the demo.\n\n- WebGL, canvas and CSS trickery\n- Interaction prototypes in days, not months\n- Occasionally wins hackathons",
        highlights: [
          "Awwwards honorable mention ×3",
          "Speaks JS, GLSL and Portuguese",
          "Based anywhere with wifi",
        ],
        stats: [
          { label: "Experiments shipped", value: 87, prefix: "", suffix: "", decimals: 0 },
          { label: "Awards", value: 3, prefix: "", suffix: "", decimals: 0 },
          { label: "Hours in devtools", value: 9.5, prefix: "", suffix: "k", decimals: 1 },
        ],
      },
    },
    {
      ...createSection("projects"),
      layout: "masonry",
      motions: [motion("fade-up", "heading"), motion("blur-in", "card")],
      content: {
        heading: "Things I made",
        items: [
          {
            title: "Blobmaker 3000",
            description: "Generative SVG blob tool used by 40k designers.",
            image: "https://picsum.photos/seed/pf-blob/800/500",
            tags: ["SVG", "Generative"],
            links: [{ label: "Play", href: "https://example.com/blob" }],
          },
          {
            title: "Scrolljam",
            description: "A scrollytelling demo reel. Best with sound.",
            image: "https://picsum.photos/seed/pf-scroll/800/1100",
            tags: ["Scrollytelling", "GSAP-free"],
          },
          {
            title: "Tiny Piano",
            description: "Web audio toy; 12 keys, infinite regret.",
            tags: ["Web Audio"],
            links: [{ label: "Try it", href: "https://example.com/piano" }],
          },
          {
            title: "Confetti engine",
            description: "4KB canvas confetti with physics.",
            tags: ["Canvas", "Open source"],
          },
        ],
      },
    },
    {
      ...createSection("skills"),
      layout: "chips",
      motions: [motion("fade-up", "heading"), motion("stats-stagger", "chip")],
      content: {
        heading: "Tricks I know",
        groups: [
          { label: "Core", items: ["TypeScript", "React", "Canvas", "WebGL"] },
          { label: "Extras", items: ["Shaders", "Web Audio", "Motion design", "Figma"] },
        ],
      },
    },
    {
      ...createSection("contact"),
      layout: "centered",
      motions: [motion("fade-up", "heading"), motion("glow-pulse", "email", { repeat: "loop" })],
      content: {
        heading: "Let's make something weird",
        blurb: "Freelance openings from March. Bring your strangest idea.",
        email: "jo@example.com",
        socials: [
          { label: "GitHub", url: "https://github.com/jo-park" },
          { label: "X", url: "https://x.com/jo_park" },
        ],
      },
    },
  ],
});
