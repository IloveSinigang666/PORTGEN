import { z } from "zod";

export const EFFECT_IDS = [
  "shader-gradient-mesh",
  "particle-constellation",
  "noise-dissolve",
  "cursor-trail",
  "tilt-cards",
  "image-displacement",
  "spotlight",
  "grain",
  "confetti",
  "rain",
  "snow",
  "aurora",
  "floating-orbs",
  "grid-drift",
  "twinkle",
  "fluid-flow",
  "starfield-3d",
] as const;

export type EffectId = (typeof EFFECT_IDS)[number];

export const EffectItemSchema = z.object({
  /** Stable reference to a section id or a document-level slot. */
  id: z.string().min(1),
  effect: z.enum(EFFECT_IDS),
  /** Slot name, or "section" for whole-section backgrounds. */
  target: z.string().min(1),
  options: z.record(z.string(), z.unknown()).default({}),
});

export type EffectItem = z.infer<typeof EffectItemSchema>;

const EffectsConfigSchema = z.object({
  quality: z.enum(["full", "eco", "off"]).default("full"),
  /** Hard cap on simultaneously mounted WebGL/canvas effects. */
  maxConcurrent: z.number().min(1).max(3).default(2),
  respectReducedMotion: z.boolean().default(true),
  items: z.array(EffectItemSchema).max(10).default([]),
});

export const EffectsSchema = EffectsConfigSchema;

export type Effects = z.infer<typeof EffectsSchema>;

export const EFFECTS_DEFAULT: Effects = EffectsConfigSchema.parse({});

/** Effects that need a WebGL or canvas surface. */
export const HEAVY_EFFECT_IDS: ReadonlySet<EffectId> = new Set(EFFECT_IDS);
