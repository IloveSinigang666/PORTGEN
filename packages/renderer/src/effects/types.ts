/**
 * Effect module contract (plan §10.1).
 *
 * Every effect — WebGL, canvas or DOM — implements the same interface, so the
 * React export and the single-file HTML export mount them identically.
 * `fallback()` is REQUIRED: every effect must render something acceptable in
 * every capability branch (WebGL2 → WebGL1 → cheap variant → fallback).
 */

export interface EffectContext {
  /** The host element the effect renders into (canvas is appended here). */
  host: HTMLElement;
  /** Serialised options from the document (`effects.items[].options`). */
  options: Record<string, unknown>;
  quality: "full" | "eco";
  reducedMotion: boolean;
  /** Mutated by the mount wrapper as the host scrolls in/out of view. */
  visible: boolean;
}

export interface EffectHandle {
  destroy(): void;
}

export interface EffectModule {
  id: string;
  label: string;
  /** WebGL effects share one context slot (plan R10 / §10.7). */
  needsWebGL: boolean;
  /** Where this effect can attach. */
  targets: ReadonlySet<"section" | "cards" | "images" | "viewport" | "intro">;
  mount(ctx: EffectContext): EffectHandle | null;
  /** Must always produce something acceptable. Never throws. */
  fallback(ctx: EffectContext): void;
}

export function num(options: Record<string, unknown>, key: string, fallback: number): number {
  const value = Number(options[key]);
  return Number.isFinite(value) ? value : fallback;
}

export function str(options: Record<string, unknown>, key: string, fallback: string): string {
  const value = options[key];
  return typeof value === "string" ? value : fallback;
}
