import { z } from "zod";

export const INTRO_PRESET_IDS = [
  "counter-curtain",
  "name-mask",
  "split-shutter",
  "circle-wipe",
  "typewriter-decode",
  "minimal-fade",
  "gate",
  "shader-reveal",
  "particle-assemble",
  "terminal",
  "ring-count",
  "letter-cascade",
  "blinds",
  "barcode-scan",
  "neon-sign",
] as const;

export type IntroPresetId = (typeof INTRO_PRESET_IDS)[number];

const IntroConfigSchema = z.object({
  enabled: z.boolean().default(true),
  preset: z.enum(INTRO_PRESET_IDS).default("counter-curtain"),
  /** Lower bound for how long the overlay stays up. */
  minDuration: z.number().min(0).max(2500).default(1500),
  /** Hard cap. A timer independent of everything else hides the overlay here. */
  maxDuration: z.number().min(800).max(4000).default(3000),
  waitForAssets: z.boolean().default(true),
  /** "session" shows it once per browser session. */
  show: z.enum(["always", "session"]).default("session"),
  skippable: z.boolean().default(true),
  background: z.enum(["theme", "gradient", "shader"]).default("theme"),
  gate: z.object({ label: z.string().max(24) }).optional(),
  audio: z.string().max(2048).optional(),
});

export const IntroSchema = IntroConfigSchema.superRefine((value, ctx) => {
  if (value.maxDuration < value.minDuration) {
    ctx.addIssue({
      code: "custom",
      path: ["maxDuration"],
      message: "maxDuration must be greater than or equal to minDuration",
    });
  }

  if (value.preset === "gate" && !value.gate) {
    ctx.addIssue({
      code: "custom",
      path: ["gate"],
      message: "The gate preset requires a gate label",
    });
  }

  if (value.audio && value.preset !== "gate") {
    ctx.addIssue({
      code: "custom",
      path: ["audio"],
      message: "Audio requires the gate preset (browsers block autoplay otherwise)",
    });
  }
});

export type Intro = z.infer<typeof IntroSchema>;

/** Fully-defaulted intro config. */
export const INTRO_DEFAULT: Intro = IntroConfigSchema.parse({});
