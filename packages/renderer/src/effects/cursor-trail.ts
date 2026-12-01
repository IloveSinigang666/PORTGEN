import { subscribe } from "./ticker";
import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Cursor trail — desktop pointers only (plan §10.3). Mounted at the viewport
 * level (`target: "viewport"`); touch devices get nothing, silently.
 */

interface Point {
  x: number;
  y: number;
  life: number;
}

export const cursorTrail: EffectModule = {
  id: "cursor-trail",
  label: "Cursor trail",
  needsWebGL: false,
  targets: new Set(["viewport"]),

  mount(ctx: EffectContext): EffectHandle | null {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return null; // touch: silently disabled (plan §10.3)
    }
    if (ctx.reducedMotion) {
      return null;
    }

    const canvas = document.createElement("canvas");
    canvas.className = "pf-fx-trail";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    const context = canvas.getContext("2d");
    if (!context) {
      canvas.remove();
      return null;
    }

    const length = Math.round(num(ctx.options, "length", 14));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const points: Point[] = [];
    let pointer = { x: -100, y: -100 };

    const resize = () => {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(document.body);

    const accent =
      getComputedStyle(document.documentElement).getPropertyValue("--pf-color-accent").trim() ||
      "#7c5cff";

    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      points.push({ x: event.clientX, y: event.clientY, life: 1 });
      while (points.length > length) points.shift();
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const unsubscribe = subscribe(() => {
      if (!ctx.visible) return;
      const width = window.innerWidth;
      const height = window.innerHeight;
      context.clearRect(0, 0, width, height);

      context.strokeStyle = accent;
      context.lineCap = "round";
      for (let i = 1; i < points.length; i += 1) {
        const a = points[i - 1]!;
        const b = points[i]!;
        const age = i / points.length;
        context.globalAlpha = age * 0.5;
        context.lineWidth = 1 + age * 2.5;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.stroke();
      }
      context.globalAlpha = 1;

      if (pointer.x > 0) {
        context.fillStyle = accent;
        context.beginPath();
        context.arc(pointer.x, pointer.y, 3, 0, Math.PI * 2);
        context.fill();
      }
    }, ctx.quality);

    return {
      destroy() {
        unsubscribe();
        observer.disconnect();
        window.removeEventListener("pointermove", onMove);
        canvas.remove();
      },
    };
  },

  fallback(): void {
    // intentionally invisible on touch/reduced-motion
  },
};
