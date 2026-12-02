import type { CSSProperties } from "react";
import type { PortfolioDocument, Section } from "@pf/schema";

/**
 * Turns a MotionRef stored on a section into markup attributes (plan §8.1).
 *
 * Everything the runtime needs lives in `data-pf-*` attributes plus CSS custom
 * properties, so the exported HTML is self-describing and the runtime stays
 * ~3 KB.
 *
 * Every slot element also carries `data-pf-slot` plus its positional nudge
 * (plan §7.8) — applied even when the slot has no motion, and composed with
 * motion attrs when it does.
 */

export interface MotionSlotProps {
  "data-pf-slot"?: string;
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
  const offset = section.slotOffsets?.[slot];
  const base: MotionSlotProps = {
    "data-pf-slot": slot,
    style: offset
      ? ({
          "--pf-slot-x": `${offset.x ?? 0}em`,
          "--pf-slot-y": `${offset.y ?? 0}em`,
        } as CSSProperties)
      : undefined,
  };

  if (doc.motion.intensity === "off") return base;

  const ref = section.motions.find((motion) => motion.target === slot);
  if (!ref) return base;

  return {
    ...base,
    "data-pf-motion": ref.preset,
    "data-pf-trigger": ref.trigger,
    "data-pf-delay": String(ref.delay),
    "data-pf-duration": String(ref.duration),
    style: {
      ...(base.style ?? {}),
      "--pf-delay": `${ref.delay}ms`,
      "--pf-duration": `${ref.duration}ms`,
    } as CSSProperties,
  };
}
