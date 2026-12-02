import { z } from "zod";
import { HexColorSchema } from "../theme";
import { HrefSchema, ImageUrlSchema, SectionBase } from "./common";

/**
 * Free-form poster section (plan §7.9, Level 3): a canvas with absolutely
 * positioned elements. Position and size are percentages of the canvas, so
 * the whole composition scales cleanly at every viewport — poster semantics,
 * not flow content.
 */

export const POSTER_ASPECTS = ["16/9", "21/9", "4/3", "1/1", "full"] as const;

export const POSTER_ELEMENT_KINDS = ["text", "image", "button", "shape"] as const;

export const PosterElementSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(POSTER_ELEMENT_KINDS),
  x: z.number().min(-20).max(100).default(5),
  y: z.number().min(-20).max(100).default(5),
  w: z.number().min(2).max(120).default(40),
  h: z.number().min(2).max(120).default(20),
  z: z.number().min(0).max(30).default(1),
  text: z.string().max(600).optional(),
  href: HrefSchema.optional(),
  src: ImageUrlSchema.optional(),
  fontSize: z.number().min(0.5).max(12).default(3),
  color: HexColorSchema.optional(),
  background: HexColorSchema.optional(),
  radius: z.number().min(0).max(200).optional(),
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
  align: z.enum(["left", "center", "right"]).optional(),
});

export type PosterElement = z.infer<typeof PosterElementSchema>;

export const PosterContentSchema = z.object({
  aspect: z.enum(POSTER_ASPECTS).default("16/9"),
  background: z.enum(["surface", "accent", "gradient"]).default("surface"),
  elements: z.array(PosterElementSchema).max(24).default([]),
});

export const POSTER_LAYOUTS = ["canvas"] as const;

export const PosterSectionSchema = z.object({
  type: z.literal("poster"),
  ...SectionBase,
  layout: z.enum(POSTER_LAYOUTS).default("canvas"),
  content: PosterContentSchema,
});

export type PosterSection = z.infer<typeof PosterSectionSchema>;
