import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Twinkle (plan §10.3b): tiny star specks pulsing in place across the page.
 * Fixed positions with randomized phase; one shared CSS keyframe does the
 * animation, so it costs nothing per frame.
 */
export const twinkle: EffectModule = {
  id: "twinkle",
  label: "Twinkle",
  needsWebGL: false,
  targets: new Set(["viewport"]),

  mount(ctx: EffectContext): EffectHandle | null {
    const overlay = document.createElement("div");
    overlay.className = "pf-fx-twinkle";
    overlay.setAttribute("aria-hidden", "true");
    ctx.host.appendChild(overlay);

    const count = ctx.quality === "eco" ? 20 : Math.round(num(ctx.options, "count", 42));
    for (let index = 0; index < count; index += 1) {
      const star = document.createElement("span");
      star.className = "pf-fx-twinkle-star";
      star.style.left = `${(Math.random() * 98 + 1).toFixed(2)}%`;
      star.style.top = `${(Math.random() * 94 + 3).toFixed(2)}%`;
      star.style.animationDuration = `${(2 + Math.random() * 3.5).toFixed(2)}s`;
      // Negative delay desynchronises the pulses so they don't blink in sync.
      star.style.animationDelay = `${(-Math.random() * 5.5).toFixed(2)}s`;
      overlay.appendChild(star);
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
