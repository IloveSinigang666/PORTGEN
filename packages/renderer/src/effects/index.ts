import type { Effects } from "@pf/schema";
import { confetti } from "./confetti";
import { cursorTrail } from "./cursor-trail";
import { grain } from "./grain";
import { imageDisplacement } from "./image-displacement";
import { noiseDissolve } from "./noise-dissolve";
import { particleConstellation } from "./particle-constellation";
import { shaderGradient } from "./shader-gradient";
import { spotlight } from "./spotlight";
import { tiltCards } from "./tilt-cards";
import type { EffectContext, EffectModule } from "./types";
import { rain, snow } from "./weather";

export const EFFECT_MODULES: readonly EffectModule[] = [
  shaderGradient,
  particleConstellation,
  cursorTrail,
  tiltCards,
  imageDisplacement,
  noiseDissolve,
  spotlight,
  grain,
  confetti,
  rain,
  snow,
];

export function moduleFor(effectId: string): EffectModule | undefined {
  return EFFECT_MODULES.find((module) => module.id === effectId);
}

export type { EffectContext, EffectModule, EffectHandle } from "./types";
export { webglSupported } from "./webgl/context";

/**
 * Downscales quality on low-end devices (plan §10.4): a "full" request from a
 * phone with < 4 GB becomes "eco".
 */
function resolveQuality(requested: Effects["quality"]): "full" | "eco" | "off" {
  if (requested === "off") return "off";
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency ?? 8;
  if (requested === "full" && ((memory !== undefined && memory < 4) || cores < 4)) {
    return "eco";
  }
  return requested;
}

/**
 * Mounts every configured effect under `root` (plan §10.2–10.5).
 *
 * Guarantees:
 *  - quality "off" or reduced motion → nothing mounts
 *  - WebGL effects that can't get the context slot → their fallback
 *  - more than `maxConcurrent` heavy effects → the extras are skipped
 *  - a throwing effect never breaks the page
 */
export function initEffects(root: ParentNode, effects: Effects): () => void {
  const quality = resolveQuality(effects.quality);
  if (quality === "off" || effects.items.length === 0) {
    return () => undefined;
  }

  const reduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return () => undefined;

  const destroys: Array<() => void> = [];
  // Single slot per host: a document that somehow holds two effects for the
  // same target id mounts only the first (editor dedupes on save/load too).
  const mountedHosts = new Set<string>();
  let heavyMounted = 0;

  for (const item of effects.items) {
    const module = moduleFor(item.effect);
    if (!module) continue;

    if (module.needsWebGL || module.targets.has("viewport") === false) {
      if (heavyMounted >= effects.maxConcurrent) continue;
    }

    const host: HTMLElement | null =
      module.targets.has("viewport") && item.target === "viewport"
        ? document.body
        : item.target === "intro"
          ? root.querySelector<HTMLElement>("#pf-intro")
          : (root.querySelector<HTMLElement>(`[data-pf-section-id="${item.id}"]`) ??
            (module.targets.has("cards")
              ? root.querySelector<HTMLElement>(".pf-projects")
              : null));
    if (!host) continue;
    if (mountedHosts.has(item.id)) continue;
    mountedHosts.add(item.id);

    const ctx: EffectContext = {
      host,
      options: item.options,
      quality,
      reducedMotion: reduced,
      visible: true,
    };

    // Pause the effect's ticking while offscreen.
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        ctx.visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 },
    );
    visibilityObserver.observe(host);

    try {
      const handle = module.mount(ctx);
      if (handle) {
        if (module.needsWebGL || module.id === "particle-constellation") heavyMounted += 1;
        destroys.push(() => {
          visibilityObserver.disconnect();
          handle.destroy();
        });
      } else {
        visibilityObserver.disconnect();
        module.fallback(ctx);
      }
    } catch {
      visibilityObserver.disconnect();
      try {
        module.fallback(ctx);
      } catch {
        // nothing more we can do; the page is still fine
      }
    }
  }

  return () => destroys.forEach((destroy) => destroy());
}
