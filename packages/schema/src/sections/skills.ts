import { z } from "zod";
import { SectionBase } from "./common";

export const SKILLS_LAYOUTS = ["chips", "bars", "grid"] as const;

export const SkillGroupSchema = z.object({
  label: z.string().max(60),
  items: z.array(z.string().max(40)).max(24).default([]),
});

export const SkillsContentSchema = z.object({
  heading: z.string().max(80).default("Skills"),
  groups: z.array(SkillGroupSchema).max(8).default([]),
});

export const SkillsSectionSchema = z.object({
  ...SectionBase,
  type: z.literal("skills"),
  layout: z.enum(SKILLS_LAYOUTS).default("chips"),
  content: SkillsContentSchema,
});

export type SkillsSection = z.infer<typeof SkillsSectionSchema>;
export type SkillsContent = z.infer<typeof SkillsContentSchema>;
export type SkillGroup = z.infer<typeof SkillGroupSchema>;
