import { z } from "zod";
import { HexColorSchema } from "../theme";
import { MotionRefSchema } from "../motion";

export const SECTION_TYPES = [
  "hero",
  "about",
  "projects",
  "skills",
  "experience",
  "contact",
  "poster",
] as const;

export type SectionType = (typeof SECTION_TYPES)[number];

export const SOCIAL_LABELS = [
  "GitHub",
  "LinkedIn",
  "X",
  "Dribbble",
  "Behance",
  "Website",
  "Email",
] as const;

export const SocialSchema = z.object({
  label: z.enum(SOCIAL_LABELS),
  url: z.string().max(2048),
});

export type Social = z.infer<typeof SocialSchema>;

/**
 * In-page anchors, absolute URLs, mail and telephone links are allowed.
 * Everything else (notably `javascript:`) is rejected.
 */
export const HrefSchema = z
  .string()
  .max(2048)
  .refine(
    (value) =>
      value.startsWith("#") ||
      /^(?:https?:|mailto:|tel:|\/)/i.test(value) ||
      value.startsWith("./"),
    "Unsupported URL scheme",
  );

export const ImageUrlSchema = z
  .string()
  .max(2048)
  .refine(
    (value) => /^https?:\/\//i.test(value) || value.startsWith("/"),
    "Expected an absolute http(s) URL or a root-relative path",
  );

export const ThemeOverrideSchema = z.object({
  bg: HexColorSchema.optional(),
  fg: HexColorSchema.optional(),
  accent: HexColorSchema.optional(),
  surface: HexColorSchema.optional(),
});

export type ThemeOverride = z.infer<typeof ThemeOverrideSchema>;

/**
 * Per-section text sizing (plan §7.6). Multipliers over the theme's type
 * scale — 1 = template default. Kept optional so pre-existing documents and
 * templates need no migration.
 */
export const TypeScaleSchema = z.object({
  heading: z.number().min(0.75).max(1.5).optional(),
  body: z.number().min(0.75).max(1.5).optional(),
});

export type TypeScale = z.infer<typeof TypeScaleSchema>;

/**
 * Level-2 placement (plan §7.8): per-slot positional nudges in em — relative
 * offsets that compose with motion transforms and scale with the text.
 */
export const SlotOffsetSchema = z.object({
  x: z.number().min(-6).max(6).optional(),
  y: z.number().min(-6).max(6).optional(),
});

/**
 * Fields shared by every section. Spread into each section's object schema.
 */
export const SectionBase = {
  id: z.string().min(1),
  visible: z.boolean().default(true),
  motions: z.array(MotionRefSchema).max(6).default([]),
  themeOverride: ThemeOverrideSchema.optional(),
  typeScale: TypeScaleSchema.optional(),
  /** Level-1 placement (plan §7.7): optional per-section overrides. */
  align: z.enum(["left", "center", "right"]).optional(),
  imagePosition: z.enum(["left", "right", "top"]).optional(),
  width: z.number().min(720).max(1440).optional(),
  density: z.enum(["compact", "normal", "airy"]).optional(),
  slotOffsets: z.record(z.string(), SlotOffsetSchema.optional()).optional(),
} as const;
