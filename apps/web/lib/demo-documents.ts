import type { PortfolioDocument } from "@pf/schema";
import { minimalTemplate } from "@pf/templates";

/**
 * Hardcoded demo documents for the `/p/[slug]` route.
 * Phase 2+ replaces the source with published portfolios from Supabase; the
 * route itself does not change (plan §12.5: /p/[slug] is the cheapest export
 * test). `intro` exists to exercise the Phase-4 preloader.
 */
export const DEMO_DOCS: Record<string, PortfolioDocument> = {
  demo: minimalTemplate,
  intro: {
    ...minimalTemplate,
    meta: {
      ...minimalTemplate.meta,
      name: "Ada Okafor",
      seo: {
        title: "Intro demo — Ada Okafor",
        description: "Demonstrates the portfolio intro sequence and scroll theme morph.",
      },
    },
    intro: {
      enabled: true,
      preset: "typewriter-decode",
      minDuration: 1600,
      maxDuration: 3000,
      waitForAssets: true,
      show: "always",
      skippable: true,
      background: "theme",
    },
    sections: minimalTemplate.sections.map((section) =>
      section.type === "about"
        ? {
            ...section,
            themeOverride: {
              accent: "#0d9488",
              accent2: "#84cc16",
              surface: "#eef7f2",
            },
          }
        : section,
    ),
    effects: {
      quality: "full",
      maxConcurrent: 2,
      respectReducedMotion: true,
      items: [
        {
          id: minimalTemplate.sections[0]!.id,
          effect: "shader-gradient-mesh",
          target: "section",
          options: { speed: 1 },
        },
        {
          id: "document",
          effect: "cursor-trail",
          target: "viewport",
          options: { length: 14 },
        },
        {
          id: minimalTemplate.sections[2]!.id,
          effect: "tilt-cards",
          target: "cards",
          options: { strength: 8 },
        },
        {
          id: "intro",
          effect: "noise-dissolve",
          target: "intro",
          options: {},
        },
      ],
    },
  },
};

export function getDemoDocument(slug: string): PortfolioDocument | null {
  return DEMO_DOCS[slug] ?? null;
}

export function getDemoMetadata(slug: string): { title: string; description: string } | null {
  const doc = DEMO_DOCS[slug];
  if (!doc) return null;
  return {
    title: doc.meta.seo.title || doc.meta.name,
    description: doc.meta.seo.description,
  };
}
