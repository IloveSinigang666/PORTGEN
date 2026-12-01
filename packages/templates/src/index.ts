import type { PortfolioDocument } from "@pf/schema";
import { minimalTemplate } from "./minimal";

export interface TemplateSummary {
  id: string;
  name: string;
  description: string;
  /** Returns an isolated copy so callers can mutate freely. */
  create: () => PortfolioDocument;
}

export const TEMPLATES: readonly TemplateSummary[] = [
  {
    id: "minimal",
    name: "Minimal",
    description: "Light, typographic, no intro. Quiet entrance motion.",
    create: () => structuredClone(minimalTemplate),
  },
];

export function getTemplate(id: string): TemplateSummary | undefined {
  return TEMPLATES.find((template) => template.id === id);
}

export { minimalTemplate };
export { motion } from "./util";
