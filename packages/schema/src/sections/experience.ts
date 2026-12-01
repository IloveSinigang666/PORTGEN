import { z } from "zod";
import { SectionBase } from "./common";

export const EXPERIENCE_LAYOUTS = ["timeline", "compact"] as const;

export const ExperienceItemSchema = z.object({
  role: z.string().max(120),
  org: z.string().max(120).default(""),
  start: z.string().max(24).default(""),
  end: z.string().max(24).default(""),
  summary: z.string().max(600).default(""),
  bullets: z.array(z.string().max(240)).max(8).default([]),
});

export const ExperienceContentSchema = z.object({
  heading: z.string().max(80).default("Experience"),
  items: z.array(ExperienceItemSchema).max(20).default([]),
});

export const ExperienceSectionSchema = z.object({
  ...SectionBase,
  type: z.literal("experience"),
  layout: z.enum(EXPERIENCE_LAYOUTS).default("timeline"),
  content: ExperienceContentSchema,
});

export type ExperienceSection = z.infer<typeof ExperienceSectionSchema>;
export type ExperienceContent = z.infer<typeof ExperienceContentSchema>;
export type ExperienceItem = z.infer<typeof ExperienceItemSchema>;
