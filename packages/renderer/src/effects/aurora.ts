import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Aurora (plan §10.3b): large soft gradient blobs drifting behind the page.
 * Pure CSS keyframes — GPU-composited transforms only, zero per-frame JS.
 * Fallback: nothing needed; the overlay IS the effect and costs nothing.
 */
export const aurora: EffectModule = {
  id: "aurora",
  label: "Aurora",
  needsWebGL: false,
  targets: new Set(["viewport"]),

  mount(ctx: EffectContext): EffectHandle | null {
    const overlay = document.createElement("div");
    overlay.className = "pf-fx-aurora";
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.setProperty("--pf-aurora-speed", String(num(ctx.options, "speed", 1)));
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
