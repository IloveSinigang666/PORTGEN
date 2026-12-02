import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Film grain (plan §10.3): a subtle animated noise overlay. Pure CSS — an
 * feTurbulence data URI with a stepped position jitter, so it costs nothing
 * per frame.
 */
export const grain: EffectModule = {
  id: "grain",
  label: "Film grain",
  needsWebGL: false,
  targets: new Set(["viewport"]),

  mount(ctx: EffectContext): EffectHandle | null {
    const overlay = document.createElement("div");
    overlay.className = "pf-fx-grain";
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.setProperty("--pf-grain-opacity", String(num(ctx.options, "opacity", 0.07)));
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
