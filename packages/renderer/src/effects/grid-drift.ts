import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Grid drift (plan §10.3b): a subtle perspective grid panning behind the
 * page, fading out toward the edges via a radial mask. Pure CSS background
 * animation — one composited layer, no per-frame JS.
 */
export const gridDrift: EffectModule = {
  id: "grid-drift",
  label: "Grid drift",
  needsWebGL: false,
  targets: new Set(["viewport"]),

  mount(ctx: EffectContext): EffectHandle | null {
    const overlay = document.createElement("div");
    overlay.className = "pf-fx-grid";
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.setProperty("--pf-grid-speed", String(num(ctx.options, "speed", 1)));
    ctx.host.appendChild(overlay);

    return {
      destroy() {
        overlay.remove();
      },
    };
  },

  fallback(): void {
    // The overlay is the whole effect; without it nothing degrades.
  },
};
