import { z } from "zod";
import { HrefSchema, ImageUrlSchema, SectionBase } from "./common";

export const HERO_LAYOUTS = [
  "centered",
  "split-left",
  "split-right",
  "asymmetric",
  "full-bleed",
] as const;

export const HeroContentSchema = z.object({
  eyebrow: z.string().max(60).default(""),
  headline: z.string().max(120),
  subhead: z.string().max(280).default(""),
  ctas: z
    .array(z.object({ label: z.string().max(40), href: HrefSchema }))
    .max(3)
    .default([]),
  avatar: ImageUrlSchema.optional(),
  background: z.enum(["none", "gradient", "grid", "noise", "image"]).default("gradient"),
  /** Required when background === "image". */
  backgroundImage: ImageUrlSchema.optional(),
});

export const HeroSectionSchema = z.object({
  ...SectionBase,
  type: z.literal("hero"),
  layout: z.enum(HERO_LAYOUTS).default("split-left"),
  content: HeroContentSchema,
});

export type HeroSection = z.infer<typeof HeroSectionSchema>;
export type HeroContent = z.infer<typeof HeroContentSchema>;
