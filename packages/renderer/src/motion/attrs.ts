import type { CSSProperties } from "react";
import type { PortfolioDocument, Section } from "@pf/schema";

/**
 * Turns a MotionRef stored on a section into markup attributes (plan §8.1).
 *
 * Everything the runtime needs lives in `data-pf-*` attributes plus CSS custom
 * properties, so the exported HTML is self-describing and the runtime stays
 * ~3 KB.
 */

export interface MotionSlotProps {
  "data-pf-motion"?: string;
  "data-pf-trigger"?: "load" | "scroll" | "hover";
  "data-pf-delay"?: string;
  "data-pf-duration"?: string;
  style?: CSSProperties;
}

export function motionSlotProps(
  section: Section,
  slot: string,
  doc: PortfolioDocument,
): MotionSlotProps {
  if (doc.motion.intensity === "off") return {};

  const ref = section.motions.find((motion) => motion.target === slot);
  if (!ref) return {};

  return {
    "data-pf-motion": ref.preset,
    "data-pf-trigger": ref.trigger,
    "data-pf-delay": String(ref.delay),
    "data-pf-duration": String(ref.duration),
    style: {
      "--pf-delay": `${ref.delay}ms`,
      "--pf-duration": `${ref.duration}ms`,
    } as CSSProperties,
  };
}
