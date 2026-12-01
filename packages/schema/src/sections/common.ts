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
 * Fields shared by every section. Spread into each section's object schema.
 */
export const SectionBase = {
  id: z.string().min(1),
  visible: z.boolean().default(true),
  motions: z.array(MotionRefSchema).max(6).default([]),
  themeOverride: ThemeOverrideSchema.optional(),
} as const;
