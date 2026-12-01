import type { MotionRef, MotionPresetId } from "@pf/schema";

/** Builds a fully-specified MotionRef with defaults (templates are typed data). */
export function motion(
  preset: MotionPresetId,
  target: string,
  overrides: Partial<Omit<MotionRef, "preset" | "target">> = {},
): MotionRef {
  return {
    preset,
    target,
    trigger: "scroll",
    delay: 0,
    duration: 700,
    repeat: "none",
    ...overrides,
  };
}
