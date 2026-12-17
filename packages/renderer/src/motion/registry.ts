import {
  MOTION_PRESET_IDS,
  SLOTS,
  type MotionPresetId,
  type SlotOwner,
} from "@pf/schema";

/**
 * Motion preset metadata (plan §8.2). The ID list is owned by @pf/schema; this
 * registry adds what the picker and runtime need. Invariants — unique ids,
 * every schema id present, CSS class coverage — are enforced by test.
 */

export type MotionSlotKind = "text" | "block" | "number" | "background";

export type MotionCategory = "entrance" | "text" | "emphasis" | "number" | "theme";

export interface MotionPresetMeta {
  id: MotionPresetId;
  label: string;
  category: MotionCategory;
  kinds: MotionSlotKind[];
  /** Presets that animate fine with CSS need no JS to end in the right state. */
  requiresJs: boolean;
}

export const SLOT_KINDS: Record<SlotOwner, Record<string, MotionSlotKind>> = {
  hero: {
    headline: "text",
    subhead: "text",
    cta: "block",
    avatar: "block",
    background: "background",
  },
  about: { heading: "text", body: "block", image: "block", stat: "number" },
  projects: {
    heading: "text",
    card: "block",
    cardImage: "block",
    cardTitle: "text",
    cardTag: "block",
  },
  skills: { heading: "text", group: "block", chip: "block", bar: "number" },
  experience: { heading: "text", item: "block", company: "text", bullet: "block" },
  contact: { heading: "text", blurb: "block", email: "block", social: "block" },
  // Poster elements position freely (§7.9) — no flow motion slots yet.
  poster: {},
  document: { intro: "block", nav: "block", footer: "block" },
};

const TEXT = ["text"] as const;
const BLOCK = ["block"] as const;
const NUMBER = ["number"] as const;
const BACKGROUND = ["background"] as const;
const ANY: MotionSlotKind[] = ["text", "block", "number", "background"];

export const MOTION_PRESETS: readonly MotionPresetMeta[] = [
  // entrance / block
  { id: "fade-in", label: "Fade in", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "fade-up", label: "Fade up", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "fade-down", label: "Fade down", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "fade-left", label: "Fade from right", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "fade-right", label: "Fade from left", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "blur-in", label: "Blur in", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "scale-in", label: "Scale in", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "clip-wipe", label: "Wipe reveal", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "line-mask", label: "Line mask", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "rotate-in", label: "Rotate in", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "flip-in", label: "Flip in", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "elastic-pop", label: "Elastic pop", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "diagonal-slide", label: "Diagonal slide", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "mask-wipe", label: "Mask wipe", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "bounce-in", label: "Bounce in", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "swing-in", label: "Swing in", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "tilt-in", label: "Tilt in", category: "entrance", kinds: [...ANY], requiresJs: false },
  { id: "slide-rotate", label: "Slide rotate", category: "entrance", kinds: [...ANY], requiresJs: false },

  // text
  { id: "typewriter", label: "Typewriter", category: "text", kinds: [...TEXT], requiresJs: true },
  { id: "split-stagger", label: "Split letters", category: "text", kinds: [...TEXT], requiresJs: false },
  { id: "word-stagger", label: "Split words", category: "text", kinds: [...TEXT], requiresJs: false },
  { id: "wave", label: "Wave", category: "text", kinds: [...TEXT], requiresJs: false },
  { id: "blur-stagger", label: "Blur stagger", category: "text", kinds: [...TEXT], requiresJs: false },
  { id: "scramble", label: "Scramble / decode", category: "text", kinds: [...TEXT], requiresJs: true },
  { id: "gradient-shimmer", label: "Gradient shimmer", category: "text", kinds: [...TEXT], requiresJs: false },
  { id: "shine-sweep", label: "Shine sweep", category: "text", kinds: [...TEXT], requiresJs: false },
  { id: "underline-draw", label: "Underline draw", category: "text", kinds: [...TEXT], requiresJs: false },
  { id: "glow-pulse", label: "Glow pulse", category: "emphasis", kinds: [...TEXT], requiresJs: false },
  { id: "hue-cycle", label: "Hue cycle", category: "emphasis", kinds: [...TEXT, ...BLOCK], requiresJs: false },
  { id: "marquee", label: "Marquee", category: "emphasis", kinds: [...TEXT], requiresJs: false },
  { id: "glitch-rgb", label: "Glitch", category: "emphasis", kinds: [...TEXT], requiresJs: false },
  { id: "outline-fill", label: "Outline fill", category: "text", kinds: [...TEXT], requiresJs: false },
  { id: "rainbow-cycle", label: "Rainbow cycle", category: "text", kinds: [...TEXT], requiresJs: false },
  { id: "neon-flicker", label: "Neon flicker", category: "text", kinds: [...TEXT], requiresJs: false },
  { id: "shadow-stretch", label: "Shadow stretch", category: "text", kinds: [...TEXT], requiresJs: false },
  { id: "word-cascade", label: "Word cascade", category: "text", kinds: [...TEXT], requiresJs: false },
  { id: "letter-drop", label: "Letter drop", category: "text", kinds: [...TEXT], requiresJs: false },

  // emphasis
  { id: "wiggle", label: "Wiggle", category: "emphasis", kinds: [...TEXT, ...BLOCK], requiresJs: false },
  { id: "pulse-ring", label: "Pulse ring", category: "emphasis", kinds: [...BLOCK], requiresJs: false },
  { id: "glow-border", label: "Glow border", category: "emphasis", kinds: [...BLOCK], requiresJs: false },
  { id: "glow-sweep", label: "Glow sweep", category: "emphasis", kinds: [...TEXT, ...BLOCK], requiresJs: false },
  { id: "border-pulse", label: "Border pulse", category: "emphasis", kinds: [...BLOCK], requiresJs: false },
  { id: "float", label: "Float", category: "emphasis", kinds: [...TEXT, ...BLOCK], requiresJs: false },
  { id: "shake", label: "Shake", category: "emphasis", kinds: [...TEXT, ...BLOCK], requiresJs: false },

  // numbers
  { id: "count-up", label: "Count up", category: "number", kinds: [...NUMBER], requiresJs: true },
  { id: "count-down", label: "Count down", category: "number", kinds: [...NUMBER], requiresJs: true },
  { id: "odometer", label: "Odometer", category: "number", kinds: [...NUMBER], requiresJs: true },
  { id: "digit-scramble", label: "Digit scramble", category: "number", kinds: [...NUMBER], requiresJs: true },
  { id: "progress-ring", label: "Progress ring", category: "number", kinds: [...NUMBER], requiresJs: true },
  { id: "bar-fill", label: "Bar fill", category: "number", kinds: [...NUMBER], requiresJs: false },
  { id: "stats-stagger", label: "Stats stagger", category: "number", kinds: [...NUMBER, ...BLOCK], requiresJs: false },

  // theme
  { id: "theme-wipe", label: "Theme switch wipe", category: "theme", kinds: [...BLOCK], requiresJs: true },
  { id: "theme-scroll-morph", label: "Scroll theme morph", category: "theme", kinds: [...BLOCK], requiresJs: true },
  { id: "theme-gradient-bg", label: "Animated gradient", category: "theme", kinds: [...BACKGROUND], requiresJs: false },
];

/** Presets allowed on a given slot of a section type. */
export function presetsForSlot(owner: SlotOwner, slot: string): MotionPresetMeta[] {
  const kind = SLOT_KINDS[owner]?.[slot];
  if (!kind) return [];
  return MOTION_PRESETS.filter((preset) => preset.kinds.includes(kind));
}

export function presetById(id: MotionPresetId): MotionPresetMeta | undefined {
  return MOTION_PRESETS.find((preset) => preset.id === id);
}

/** Split-based presets render their text as per-char/word spans at build time. */
export const SPLIT_PRESETS: ReadonlySet<MotionPresetId> = new Set([
  "split-stagger",
  "word-stagger",
  "wave",
  "blur-stagger",
  "typewriter",
  "scramble",
]);

/** Sanity: the registry covers the schema's ID list exactly. */
export function registryIds(): MotionPresetId[] {
  return MOTION_PRESETS.map((preset) => preset.id);
}

export const SCHEMA_PRESET_IDS: readonly MotionPresetId[] = MOTION_PRESET_IDS;

export function slotListFor(owner: SlotOwner): readonly string[] {
  return SLOTS[owner];
}
