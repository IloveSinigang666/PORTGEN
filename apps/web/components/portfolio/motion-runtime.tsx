"use client";

import { useEffect } from "react";
import type { PortfolioDocument } from "@pf/schema";
import { initEffects, initMotion } from "@pf/renderer";

/**
 * Mounts the vanilla motion + effects runtimes from @pf/renderer after
 * hydration. The renderer itself stays pure (R1) — this thin client wrapper
 * lives in the app. In exported HTML the same runtimes ship as inline scripts
 * instead (Phase 6).
 */
export function MotionRuntime({ doc }: { doc: PortfolioDocument }) {
  useEffect(() => {
    // Builder preview: play the intro on every load, ignoring the
    // once-per-session flag (that behaviour is for visitors, not the editor).
    const cleanupMotion = initMotion(document, { ignoreIntroSession: true });
    const cleanupEffects = initEffects(document, doc.effects);
    return () => {
      cleanupMotion();
      cleanupEffects();
    };
  }, [doc.effects]);

  return null;
}
