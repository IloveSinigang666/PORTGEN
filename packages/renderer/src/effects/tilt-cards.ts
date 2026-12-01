import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * 3D tilt cards (plan §10.3) — pure DOM/CSS transforms, no canvas, and the
 * cheapest premium feel in the catalogue. Touch devices fall back to the
 * built-in hover lift.
 */

export const tiltCards: EffectModule = {
  id: "tilt-cards",
  label: "3D tilt cards",
  needsWebGL: false,
  targets: new Set(["cards", "section"]),

  mount(ctx: EffectContext): EffectHandle | null {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return null;

    const strength = num(ctx.options, "strength", 8);
    const cards = Array.from(ctx.host.querySelectorAll<HTMLElement>(".pf-card"));
    if (cards.length === 0) return null;

    cards.forEach((card) => {
      card.classList.add("pf-fx-tilt");
      card.style.willChange = "transform";
    });

    let active: HTMLElement | null = null;

    const onMove = (event: PointerEvent) => {
      const target = (event.target as HTMLElement).closest<HTMLElement>(".pf-fx-tilt");
      if (!target) return;
      if (active && active !== target) reset(active);
      active = target;

      const rect = target.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * strength * 2;
      const rotateX = (0.5 - py) * strength * 2;
      target.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(0)`;
      target.style.setProperty("--pf-mx", `${(px * 100).toFixed(1)}%`);
      target.style.setProperty("--pf-my", `${(py * 100).toFixed(1)}%`);
    };

    const reset = (card: HTMLElement) => {
      card.style.transform = "";
    };

    const onLeave = () => {
      cards.forEach(reset);
      active = null;
    };

    ctx.host.addEventListener("pointermove", onMove, { passive: true });
    ctx.host.addEventListener("pointerleave", onLeave, { passive: true });

    return {
      destroy() {
        ctx.host.removeEventListener("pointermove", onMove);
        ctx.host.removeEventListener("pointerleave", onLeave);
        cards.forEach((card) => {
          card.classList.remove("pf-fx-tilt");
          card.style.transform = "";
          card.style.willChange = "";
        });
      },
    };
  },

  fallback(): void {
    // the base .pf-card:hover lift already covers this
  },
};
