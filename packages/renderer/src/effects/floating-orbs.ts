import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Floating orbs (plan §10.3b): soft translucent circles rising gently up the
 * page. The spans carry randomized size/position/duration inline; the motion
 * itself is one shared CSS keyframe, so it stays on the compositor.
 */
export const floatingOrbs: EffectModule = {
  id: "floating-orbs",
  label: "Floating orbs",
  needsWebGL: false,
  targets: new Set(["viewport"]),

  mount(ctx: EffectContext): EffectHandle | null {
    const overlay = document.createElement("div");
    overlay.className = "pf-fx-orbs";
    overlay.setAttribute("aria-hidden", "true");
    ctx.host.appendChild(overlay);

    const count = ctx.quality === "eco" ? 6 : Math.round(num(ctx.options, "count", 10));
    for (let index = 0; index < count; index += 1) {
      const orb = document.createElement("span");
      orb.className = "pf-fx-orb";
      const size = 24 + Math.random() * 90;
      const duration = 14 + Math.random() * 14;
      orb.style.left = `${Math.min(94, Math.max(2, (index / count) * 100 + (Math.random() * 10 - 5)))}%`;
      orb.style.width = `${Math.round(size)}px`;
      orb.style.height = `${Math.round(size)}px`;
      orb.style.animationDuration = `${duration.toFixed(1)}s`;
      // Negative delay scatters the orbs along their rise immediately.
      orb.style.animationDelay = `${(-Math.random() * duration).toFixed(1)}s`;
      overlay.appendChild(orb);
    }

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
