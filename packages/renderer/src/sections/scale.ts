import type { CSSProperties } from "react";
import type { Section } from "@pf/schema";

/**
 * Per-section text sizing (plan §7.6): the section root carries multiplier
 * custom properties that the typography rules compose with the theme scale.
 * Absent/undefined values fall back to 1 — pre-existing documents render
 * identically.
 */
export function sectionScaleStyle(section: Section): CSSProperties | undefined {
  const ts = section.typeScale;
  if (!ts) return undefined;
  const style: Record<string, string> = {};
  if (ts.heading !== undefined) style["--pf-section-heading-scale"] = String(ts.heading);
  if (ts.body !== undefined) style["--pf-section-body-scale"] = String(ts.body);
  return Object.keys(style).length > 0 ? (style as CSSProperties) : undefined;
}
