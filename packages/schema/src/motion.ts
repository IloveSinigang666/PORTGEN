import { z } from "zod";

/**
 * Every animation the renderer can play. Documents store preset IDs only
 * (R7), so adding a preset later is backward compatible and never requires a
 * document migration.
 */
export const MOTION_PRESET_IDS = [
  // entrance / block
  "fade-in",
  "fade-up",
  "fade-down",
  "fade-left",
  "fade-right",
  "blur-in",
  "scale-in",
  "clip-wipe",
  "line-mask",
  "rotate-in",
  "flip-in",
  "elastic-pop",
  "diagonal-slide",
  "mask-wipe",
  "bounce-in",
  "swing-in",
  "tilt-in",
  "slide-rotate",

  // text
  "typewriter",
  "split-stagger",
  "word-stagger",
  "wave",
  "blur-stagger",
  "scramble",
  "gradient-shimmer",
  "shine-sweep",
  "underline-draw",
  "glow-pulse",
  "hue-cycle",
  "marquee",
  "glitch-rgb",
  "outline-fill",
  "rainbow-cycle",
  "neon-flicker",
  "shadow-stretch",
  "word-cascade",
  "letter-drop",

  // emphasis
  "wiggle",
  "pulse-ring",
  "glow-border",
  "glow-sweep",
  "border-pulse",
  "float",
  "shake",

  // numbers
  "count-up",
  "count-down",
  "odometer",
  "digit-scramble",
  "progress-ring",
  "bar-fill",
  "stats-stagger",

  // theme
  "theme-wipe",
  "theme-scroll-morph",
  "theme-gradient-bg",
] as const;

export type MotionPresetId = (typeof MOTION_PRESET_IDS)[number];

export const MotionPresetIdSchema = z.enum(MOTION_PRESET_IDS);

export const EASINGS = ["linear", "ease-out", "expo-out", "spring"] as const;
export type Easing = (typeof EASINGS)[number];

export const MotionRefSchema = z.object({
  preset: MotionPresetIdSchema,
  /** Slot name from SLOTS[section.type] (plan §7.4). */
  target: z.string().min(1),
  trigger: z.enum(["load", "scroll", "hover"]).default("scroll"),
  delay: z.number().min(0).max(2000).default(0),
  duration: z.number().min(100).max(3000).default(700),
  easing: z.enum(EASINGS).optional(),
  stagger: z.number().min(0).max(200).optional(),
  repeat: z.enum(["none", "loop"]).default("none"),
});

export type MotionRef = z.infer<typeof MotionRefSchema>;

export const MotionDefaultsSchema = z.object({
  intensity: z.enum(["off", "subtle", "bold"]).default("subtle"),
  easing: z.enum(EASINGS).default("expo-out"),
  respectReducedMotion: z.boolean().default(true),
  replayOnNavigate: z.boolean().default(true),
});

export type MotionDefaults = z.infer<typeof MotionDefaultsSchema>;

/** Presets whose animation is impossible without JavaScript. */
export const JS_ONLY_PRESETS: ReadonlySet<MotionPresetId> = new Set([
  "scramble",
  "typewriter",
  "count-up",
  "count-down",
  "odometer",
  "digit-scramble",
  "progress-ring",
  "theme-wipe",
  "theme-scroll-morph",
]);
