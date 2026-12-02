import type { CSSProperties } from "react";
import { SPACE_SCALE, type Section } from "@pf/schema";

/**
 * Per-section visual overrides (plan §7.6 text sizing, §7.7 placement),
 * carried as CSS custom properties on the section root:
 *
 * - `--pf-section-heading/body-scale` — text multipliers
 * - `--pf-space-scale` — density override (paddings compose with it)
 * - `--pf-section-max-width` — content width override
 *
 * Absent values fall back to the theme defaults, so pre-existing documents
 * and templates render identically.
 */
export function sectionScaleStyle(section: Section): CSSProperties | undefined {
  const style: Record<string, string> = {};

  const ts = section.typeScale;
  if (ts) {
    if (ts.heading !== undefined) style["--pf-section-heading-scale"] = String(ts.heading);
    if (ts.body !== undefined) style["--pf-section-body-scale"] = String(ts.body);
  }

  if (section.density) style["--pf-space-scale"] = String(SPACE_SCALE[section.density]);
  if (section.width) style["--pf-section-max-width"] = `${section.width}px`;

  return Object.keys(style).length > 0 ? (style as CSSProperties) : undefined;
}
