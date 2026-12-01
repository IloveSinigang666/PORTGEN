import { z } from "zod";
import { ImageUrlSchema, SectionBase } from "./common";

export const ABOUT_LAYOUTS = ["split", "stacked", "two-col"] as const;

export const AboutContentSchema = z.object({
  heading: z.string().max(80).default("About"),
  body: z.string().max(4000).default(""),
  highlights: z.array(z.string().max(120)).max(8).default([]),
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
