import { subscribe } from "./ticker";
import { type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Noise dissolve (plan §10.3) — dissolves the intro overlay away on
 * `pf:intro-done` (plan §10.7 handoff). Canvas 2D on purpose: it must never
 * compete with a hero shader for the WebGL slot.
 */

const CELL = 14;

export const noiseDissolve: EffectModule = {
  id: "noise-dissolve",
  label: "Noise dissolve (intro)",
  needsWebGL: false,
  targets: new Set(["intro"]),

  mount(ctx: EffectContext): EffectHandle | null {
    const overlay = ctx.host.closest("#pf-intro") ?? ctx.host;
    const canvas = document.createElement("canvas");
    canvas.className = "pf-fx-canvas";
    canvas.setAttribute("aria-hidden", "true");
    overlay.appendChild(canvas);

    const context = canvas.getContext("2d");
    if (!context) {
      canvas.remove();
      return null;
    }

    const resize = () => {
      canvas.width = Math.max(1, overlay.clientWidth);
      canvas.height = Math.max(1, overlay.clientHeight);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(overlay);

    const bg = getComputedStyle(overlay).backgroundColor || "#0b0b0f";
    const columns = Math.ceil(overlay.clientWidth / CELL) + 1;
    const rows = Math.ceil(overlay.clientHeight / CELL) + 1;
    // deterministic per-cell thresholds (R8)
    const thresholds: number[] = [];
    let seed = 1337;
    for (let i = 0; i < columns * rows; i += 1) {
      seed = (seed * 16807) % 2147483647;
      thresholds.push(seed / 2147483647);
    }

    let progress = 0;
    let playing = false;

    const start = () => {
      if (playing) return;
      playing = true;
      overlay.classList.add("pf-intro--dissolving");
      window.setTimeout(() => {
        overlay.classList.add("pf-intro--hidden");
        overlay.classList.remove("pf-intro--revealing", "pf-intro--dissolving");
        document.querySelector("main")?.removeAttribute("inert");
        playing = false;
      }, 900);
    };

    window.addEventListener("pf:intro-done", start, { once: true });

    const unsubscribe = subscribe(() => {
      if (!playing || !ctx.visible) return;
      progress = Math.min(1, progress + 0.03);
      context.clearRect(0, 0, canvas.width, canvas.height);

      context.fillStyle = bg;
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < columns; x += 1) {
          if (thresholds[y * columns + x]! < progress) continue;
          context.fillRect(x * CELL, y * CELL, CELL, CELL);
        }
      }
    }, ctx.quality);

    return {
      destroy() {
        unsubscribe();
        observer.disconnect();
        canvas.remove();
      },
    };
  },

  fallback(ctx: EffectContext): void {
    // the base reveal animation covers this
    ctx.host.classList.add("pf-fx-none");
  },
};
