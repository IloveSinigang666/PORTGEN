import type { PortfolioDocument } from "@pf/schema";
import { minimalTemplate } from "@pf/templates";

/**
 * Hardcoded demo documents for the `/p/[slug]` route (Phase 1 — no DB yet).
 * Phase 2 replaces this with published portfolios from Supabase; the route
 * itself does not change (plan §12.5: /p/[slug] is the cheapest export test).
 */
export const DEMO_DOCS: Record<string, PortfolioDocument> = {
  demo: minimalTemplate,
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
