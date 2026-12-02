import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Spotlight (plan §10.3): a soft radial light that follows the cursor over
 * the whole page. DOM overlay — no canvas, no ticker. Touch devices get a
 * static centered glow; reduced motion keeps it still.
 */
export const spotlight: EffectModule = {
  id: "spotlight",
  label: "Spotlight",
  needsWebGL: false,
  targets: new Set(["viewport"]),

  mount(ctx: EffectContext): EffectHandle | null {
    const glow = document.createElement("div");
    glow.className = "pf-fx-spotlight";
    glow.setAttribute("aria-hidden", "true");
    ctx.host.appendChild(glow);

    const size = num(ctx.options, "size", 40);
    const intensity = num(ctx.options, "intensity", 0.16);
    glow.style.setProperty("--pf-spot-size", `${size}vw`);
    glow.style.setProperty("--pf-spot-intensity", String(intensity));

    let raf = 0;
    let px = -1000;
    let py = -1000;

    const follow = !ctx.reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const onMove = (event: PointerEvent) => {
      px = event.clientX;
      py = event.clientY;
      if (!raf) {
        raf = window.requestAnimationFrame(() => {
          raf = 0;
          glow.style.setProperty("--pf-spot-x", `${px}px`);
          glow.style.setProperty("--pf-spot-y", `${py}px`);
        });
      }
    };

    if (follow) {
      window.addEventListener("pointermove", onMove, { passive: true });
    } else {
      // Static glow centered near the top — still gives the page depth.
      glow.style.setProperty("--pf-spot-x", "50vw");
      glow.style.setProperty("--pf-spot-y", "18vh");
    }

    return {
      destroy() {
        if (raf) window.cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onMove);
        glow.remove();
      },
    };
  },

  fallback(): void {
    // No acceptable DOM-free variant — the overlay simply stays off.
  },
};
