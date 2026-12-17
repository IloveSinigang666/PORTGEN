/**
 * Curated font catalogue.
 *
 * R6 (plan §19): fonts are an enum, never free text. Free-text families would
 * make every exported stylesheet bespoke and would break the "same CSS in both
 * export targets" guarantee.
 */

export const FONT_KEYS = [
  "system",
  "inter",
  "outfit",
  "lexend",
  "archivo",
  "manrope",
  "jakarta",
  "sora",
  "dm",
  "space",
  "bebas",
  "anton",
  "lora",
  "fraunces",
  "playfair",
  "instrument",
  "caveat",
  "jetbrains",
  "plex-mono",
] as const;

export type FontKey = (typeof FONT_KEYS)[number];

export interface FontDefinition {
  label: string;
  /** Full CSS font-family stack, including system fallbacks. */
  stack: string;
  /** Google Fonts family query. Omitted for system stacks. */
  google?: string;
}

export const FONTS: Record<FontKey, FontDefinition> = {
  system: {
    label: "System",
    stack:
      'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  },
  inter: {
    label: "Inter",
    stack: '"Inter", ui-sans-serif, system-ui, sans-serif',
    google: "Inter:wght@400;500;600;700",
  },
  outfit: {
    label: "Outfit",
    stack: '"Outfit", ui-sans-serif, system-ui, sans-serif',
    google: "Outfit:wght@400;500;600;700",
  },
  lexend: {
    label: "Lexend",
    stack: '"Lexend", ui-sans-serif, system-ui, sans-serif',
    google: "Lexend:wght@400;500;600;700",
  },
  archivo: {
    label: "Archivo",
    stack: '"Archivo", ui-sans-serif, system-ui, sans-serif',
    google: "Archivo:wght@400;500;600;700",
  },
  bebas: {
    label: "Bebas Neue",
    stack: '"Bebas Neue", Impact, ui-sans-serif, sans-serif',
    google: "Bebas+Neue",
  },
  anton: {
    label: "Anton",
    stack: '"Anton", Impact, ui-sans-serif, sans-serif',
    google: "Anton",
  },
  manrope: {
    label: "Manrope",
    stack: '"Manrope", ui-sans-serif, system-ui, sans-serif',
    google: "Manrope:wght@400;500;700;800",
  },
  jakarta: {
    label: "Plus Jakarta Sans",
    stack: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    google: "Plus+Jakarta+Sans:wght@400;500;700;800",
  },
  sora: {
    label: "Sora",
    stack: '"Sora", ui-sans-serif, system-ui, sans-serif',
    google: "Sora:wght@400;600;700",
  },
  dm: {
    label: "DM Sans",
    stack: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
    google: "DM+Sans:wght@400;500;700",
  },
  space: {
    label: "Space Grotesk",
    stack: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
    google: "Space+Grotesk:wght@400;500;700",
  },
  lora: {
    label: "Lora",
    stack: '"Lora", ui-serif, Georgia, "Times New Roman", serif',
    google: "Lora:wght@400;500;700",
  },
  fraunces: {
    label: "Fraunces",
    stack: '"Fraunces", ui-serif, Georgia, serif',
    google: "Fraunces:wght@400;600;700",
  },
  playfair: {
    label: "Playfair Display",
    stack: '"Playfair Display", ui-serif, Georgia, serif',
    google: "Playfair+Display:wght@400;600;700",
  },
  instrument: {
    label: "Instrument Serif",
    stack: '"Instrument Serif", ui-serif, Georgia, serif',
    google: "Instrument+Serif",
  },
  caveat: {
    label: "Caveat",
    stack: '"Caveat", "Segoe Script", cursive',
    google: "Caveat:wght@400;600;700",
  },
  jetbrains: {
    label: "JetBrains Mono",
    stack: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    google: "JetBrains+Mono:wght@400;500;700",
  },
  "plex-mono": {
    label: "IBM Plex Mono",
    stack: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    google: "IBM+Plex+Mono:wght@400;500;600",
  },
};

/**
 * Builds the Google Fonts stylesheet URL for a set of font keys.
 * Returns null when every font is a system stack (nothing to load).
 */
export function googleFontsHref(keys: readonly FontKey[]): string | null {
  const families = [...new Set(keys)]
    .map((key) => FONTS[key].google)
    .filter((value): value is string => Boolean(value));

  if (families.length === 0) return null;

  const params = families.map((family) => `family=${family}`).join("&");
  return `https://fonts.googleapis.com/css2?${params}&display=swap`;
}
