import type { PortfolioDocument } from "@pf/schema";
import { minimalTemplate } from "./minimal";
import { editorialTemplate } from "./editorial";
import { playfulTemplate } from "./playful";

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
  {
    id: "editorial",
    name: "Editorial",
    description: "Dark serif, full-bleed hero, bento grid, name-mask intro, tilt cards.",
    create: () => structuredClone(editorialTemplate),
  },
  {
    id: "playful",
    name: "Playful",
    description: "Rounded, shader gradient hero, masonry, wave text, cursor trail.",
    create: () => structuredClone(playfulTemplate),
  },
];

export function getTemplate(id: string): TemplateSummary | undefined {
  return TEMPLATES.find((template) => template.id === id);
}

export { minimalTemplate, editorialTemplate, playfulTemplate };
export { motion } from "./util";
