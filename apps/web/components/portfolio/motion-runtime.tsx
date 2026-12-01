"use client";

import { useEffect } from "react";
import { initMotion } from "@pf/renderer";

/**
 * Mounts the vanilla motion runtime from @pf/renderer after hydration.
 *
 * The renderer itself stays pure (R1) — this thin client wrapper lives in the
 * app. In exported HTML the same runtime ships as an inline <script> instead
 * (Phase 6).
 */
export function MotionRuntime() {
  useEffect(() => initMotion(), []);
  return null;
}
