import { z } from "zod";
import { ImageUrlSchema, SectionBase } from "./common";

export const ABOUT_LAYOUTS = ["split", "stacked", "two-col"] as const;

export const StatSchema = z.object({
  label: z.string().max(60),
  value: z.number().min(-1_000_000).max(1_000_000),
  prefix: z.string().max(4).default(""),
  suffix: z.string().max(8).default(""),
  decimals: z.number().min(0).max(2).default(0),
});

export const AboutContentSchema = z.object({
  heading: z.string().max(80).default("About"),
  body: z.string().max(4000).default(""),
  highlights: z.array(z.string().max(120)).max(8).default([]),
  stats: z.array(StatSchema).max(6).default([]),
  image: ImageUrlSchema.optional(),
});

export const AboutSectionSchema = z.object({
  ...SectionBase,
  type: z.literal("about"),
  layout: z.enum(ABOUT_LAYOUTS).default("split"),
  content: AboutContentSchema,
});

export type AboutSection = z.infer<typeof AboutSectionSchema>;
export type AboutContent = z.infer<typeof AboutContentSchema>;
export type Stat = z.infer<typeof StatSchema>;
