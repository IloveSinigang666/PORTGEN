import { z } from "zod";
import { FONT_KEYS, FONTS, type FontKey } from "./fonts";

/** Hex colours only: keeps contrast checks and exported CSS predictable. */
export const HexColorSchema = z
  .string()
  .regex(
    /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/,
    "Expected a hex colour such as #0b0b0f",
  );

export const ColorTokensSchema = z.object({
  bg: HexColorSchema,
  fg: HexColorSchema,
  muted: HexColorSchema,
  surface: HexColorSchema,
  border: HexColorSchema,
  accent: HexColorSchema,
  accent2: HexColorSchema,
});

export type ColorTokens = z.infer<typeof ColorTokensSchema>;

export const ThemeSchema = z.object({
  mode: z.enum(["light", "dark", "auto"]).default("dark"),
  colors: ColorTokensSchema,
  fonts: z.object({
    display: z.enum(FONT_KEYS),
    body: z.enum(FONT_KEYS),
    mono: z.enum(FONT_KEYS),
  }),
  radius: z.number().min(0).max(32).default(12),
  space: z.enum(["compact", "normal", "airy"]).default("normal"),
  maxWidth: z.number().min(720).max(1440).default(1120),
  headingScale: z.number().min(0.9).max(1.4).default(1),
  bodyScale: z.number().min(0.9).max(1.3).default(1),
  button: z
    .object({
      style: z.enum(["solid", "outline", "soft"]).default("solid"),
      size: z.enum(["sm", "md", "lg"]).default("md"),
      hover: z.enum(["lift", "glow", "fill", "none"]).default("lift"),
    })
    .default({ style: "solid", size: "md", hover: "lift" }),
});

export type Theme = z.infer<typeof ThemeSchema>;

export type ButtonStyle = Theme["button"]["style"];
export type ButtonSize = Theme["button"]["size"];
export type ButtonHover = Theme["button"]["hover"];

export const SPACE_SCALE = {
  compact: 0.85,
  normal: 1,
  airy: 1.18,
} as const;

export interface PalettePreset {
  id: string;
  label: string;
  mode: Theme["mode"];
  colors: ColorTokens;
}

export const PALETTES: readonly PalettePreset[] = [
  {
    id: "midnight",
    label: "Midnight",
    mode: "dark",
    colors: {
      bg: "#0b0b0f",
      fg: "#f5f5f7",
      muted: "#9b9ba8",
      surface: "#15151d",
      border: "#26262f",
      accent: "#7c5cff",
      accent2: "#22d3ee",
    },
  },
  {
    id: "paper",
    label: "Paper",
    mode: "light",
    colors: {
      bg: "#faf8f4",
      fg: "#1a1a1a",
      muted: "#6b6b6b",
      surface: "#ffffff",
      border: "#e4e0d8",
      accent: "#c2410c",
      accent2: "#0f766e",
    },
  },
  {
    id: "graphite",
    label: "Graphite",
    mode: "dark",
    colors: {
      bg: "#141414",
      fg: "#ededed",
      muted: "#8a8a8a",
      surface: "#1c1c1c",
      border: "#2a2a2a",
      accent: "#e5e5e5",
      accent2: "#a3a3a3",
    },
  },
  {
    id: "mint",
    label: "Mint",
    mode: "light",
    colors: {
      bg: "#f4fbf7",
      fg: "#0f2a22",
      muted: "#5c7a70",
      surface: "#ffffff",
      border: "#d3e8df",
      accent: "#0d9488",
      accent2: "#84cc16",
    },
  },
  {
    id: "sunset",
    label: "Sunset",
    mode: "dark",
    colors: {
      bg: "#170f14",
      fg: "#fff1f2",
      muted: "#c09aa4",
      surface: "#22151c",
      border: "#3a2330",
      accent: "#fb7185",
      accent2: "#fbbf24",
    },
  },
  {
    id: "ocean",
    label: "Ocean",
    mode: "dark",
    colors: {
      bg: "#08131f",
      fg: "#e6f1ff",
      muted: "#7d95ad",
      surface: "#0f1e2e",
      border: "#1d3146",
      accent: "#38bdf8",
      accent2: "#818cf8",
    },
  },
  {
    id: "forest",
    label: "Forest",
    mode: "dark",
    colors: {
      bg: "#0c1512",
      fg: "#eef5f0",
      muted: "#8aa89a",
      surface: "#13211c",
      border: "#22362d",
      accent: "#34d399",
      accent2: "#fbbf24",
    },
  },
  {
    id: "cyberpunk",
    label: "Cyberpunk",
    mode: "dark",
    colors: {
      bg: "#0a0a12",
      fg: "#f2f2ff",
      muted: "#8b8ba7",
      surface: "#12121f",
      border: "#23233d",
      accent: "#ff2ec4",
      accent2: "#00e5ff",
    },
  },
  {
    id: "blood-orange",
    label: "Blood Orange",
    mode: "dark",
    colors: {
      bg: "#121010",
      fg: "#fff4ec",
      muted: "#b39a8f",
      surface: "#1d1715",
      border: "#33261f",
      accent: "#ff5722",
      accent2: "#ffb74d",
    },
  },
  {
    id: "espresso",
    label: "Espresso",
    mode: "dark",
    colors: {
      bg: "#171210",
      fg: "#f3ece4",
      muted: "#a89a8d",
      surface: "#221b16",
      border: "#382c23",
      accent: "#d9a05b",
      accent2: "#a3b18a",
    },
  },
  {
    id: "nord",
    label: "Nord",
    mode: "dark",
    colors: {
      bg: "#2e3440",
      fg: "#eceff4",
      muted: "#a7b1c2",
      surface: "#3b4252",
      border: "#4c566a",
      accent: "#88c0d0",
      accent2: "#b48ead",
    },
  },
  {
    id: "rose",
    label: "Rose",
    mode: "light",
    colors: {
      bg: "#fff5f7",
      fg: "#3d0c22",
      muted: "#a16a7d",
      surface: "#ffffff",
      border: "#f5d7e0",
      accent: "#e11d63",
      accent2: "#9333ea",
    },
  },
  {
    id: "lavender",
    label: "Lavender",
    mode: "light",
    colors: {
      bg: "#f6f4fd",
      fg: "#2a2344",
      muted: "#7a729f",
      surface: "#ffffff",
      border: "#e2ddf5",
      accent: "#7c5cff",
      accent2: "#c084fc",
    },
  },
  {
    id: "candy",
    label: "Candy",
    mode: "light",
    colors: {
      bg: "#fff7fd",
      fg: "#341c3f",
      muted: "#96699c",
      surface: "#ffffff",
      border: "#f9d9f0",
      accent: "#ec4899",
      accent2: "#14b8a6",
    },
  },
  {
    id: "desert",
    label: "Desert",
    mode: "light",
    colors: {
      bg: "#fbf6ee",
      fg: "#3d2c1e",
      muted: "#93826f",
      surface: "#ffffff",
      border: "#ecdfc9",
      accent: "#c2542a",
      accent2: "#4d7c5f",
    },
  },
  {
    id: "mono",
    label: "Mono",
    mode: "light",
    colors: {
      bg: "#ffffff",
      fg: "#000000",
      muted: "#666666",
      surface: "#f5f5f5",
      border: "#e0e0e0",
      accent: "#000000",
      accent2: "#888888",
    },
  },
];

/**
 * Maps a theme to CSS custom properties (R6). This is the single source of
 * truth for token names: the renderer stylesheet, the editor preview and the
 * exported HTML all consume these exact keys.
 */
export function themeToCssVars(theme: Theme): Record<string, string> {
  // Button tokens: the variant remaps the primary button's colours, the size
  // scales its padding/font, and the hover picks its transform/shadow/sweep.
  const BUTTON_SCALES: Record<ButtonSize, number> = { sm: 0.85, md: 1, lg: 1.2 };
  const accent = theme.colors.accent;
  const primary =
    theme.button.style === "outline"
      ? { bg: "transparent", fg: accent, border: accent }
      : theme.button.style === "soft"
        ? {
            bg: `color-mix(in oklab, ${accent} 16%, transparent)`,
            fg: accent,
            border: "transparent",
          }
        : { bg: accent, fg: "#ffffff", border: accent };
  const hover =
    theme.button.hover === "lift"
      ? { transform: "translateY(-2px)", shadow: `0 10px 24px -12px ${accent}`, overlay: "0" }
      : theme.button.hover === "glow"
        ? {
            transform: "none",
            shadow: `0 0 0 1px ${accent}, 0 8px 28px -8px ${accent}`,
            overlay: "0",
          }
        : theme.button.hover === "fill"
          ? { transform: "none", shadow: "none", overlay: "1" }
          : { transform: "none", shadow: "none", overlay: "0" };

  return {
    "--pf-color-bg": theme.colors.bg,
    "--pf-color-fg": theme.colors.fg,
    "--pf-color-muted": theme.colors.muted,
    "--pf-color-surface": theme.colors.surface,
    "--pf-color-border": theme.colors.border,
    "--pf-color-accent": theme.colors.accent,
    "--pf-color-accent-2": theme.colors.accent2,

    "--pf-font-display": FONTS[theme.fonts.display].stack,
    "--pf-font-body": FONTS[theme.fonts.body].stack,
    "--pf-font-mono": FONTS[theme.fonts.mono].stack,

    "--pf-radius": `${theme.radius}px`,
    "--pf-radius-sm": `${Math.round(theme.radius * 0.5)}px`,
    "--pf-radius-lg": `${Math.round(theme.radius * 1.75)}px`,
    "--pf-space-scale": String(SPACE_SCALE[theme.space]),
    "--pf-max-width": `${theme.maxWidth}px`,
    "--pf-heading-scale": String(theme.headingScale),
    "--pf-body-scale": String(theme.bodyScale),

    "--pf-btn-scale": String(BUTTON_SCALES[theme.button.size]),
    "--pf-btn-primary-bg": primary.bg,
    "--pf-btn-primary-fg": primary.fg,
    "--pf-btn-primary-border": primary.border,
    "--pf-btn-hover-transform": hover.transform,
    "--pf-btn-hover-shadow": hover.shadow,
    "--pf-btn-hover-overlay": hover.overlay,
  };
}

/** Serialises a theme to a `:root { … }` block. */
export function themeToCss(theme: Theme): string {
  const vars = themeToCssVars(theme);
  const body = Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");
  return `:root {\n${body}\n}`;
}

/** Fonts actually referenced by a theme, for building the Google Fonts link. */
export function themeFontKeys(theme: Theme): FontKey[] {
  return [...new Set([theme.fonts.display, theme.fonts.body, theme.fonts.mono])];
}
