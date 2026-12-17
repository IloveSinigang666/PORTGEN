import { subscribe } from "./ticker";
import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Confetti burst (plan §10.3): a one-shot canvas celebration on load.
 * Pieces fall with gravity and drag; the module destroys itself when every
 * piece is gone, so the canvas never lingers.
 */

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  color: string;
  life: number;
}

export const confetti: EffectModule = {
  id: "confetti",
  label: "Confetti burst",
  needsWebGL: false,
  targets: new Set(["viewport"]),

  mount(ctx: EffectContext): EffectHandle | null {
    if (ctx.reducedMotion) return null;

    const canvas = document.createElement("canvas");
    canvas.className = "pf-fx-trail"; // fixed inset-0, pointer-events none
    canvas.setAttribute("aria-hidden", "true");
    ctx.host.appendChild(canvas);
    const context = canvas.getContext("2d");
    if (!context) {
      canvas.remove();
      return null;
    }

    const dpr = ctx.quality === "eco" ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    let width = 1;
    let height = 1;

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const styles = getComputedStyle(document.documentElement);
    const palette = [
      styles.getPropertyValue("--pf-color-accent").trim() || "#3b82f6",
      styles.getPropertyValue("--pf-color-accent-2").trim() || "#22d3ee",
      "#fbbf24",
      "#f87171",
      "#34d399",
    ];

    const count = Math.round(num(ctx.options, "count", ctx.quality === "eco" ? 70 : 140));
    const originY = num(ctx.options, "originY", 30);
    const pieces: Piece[] = Array.from({ length: count }, () => {
      const angle = (-90 + (Math.random() - 0.5) * 110) * (Math.PI / 180);
      const speed = 6 + Math.random() * 9;
      return {
        x: width / 2 + (Math.random() - 0.5) * width * 0.3,
        y: (originY / 100) * height,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 3,
        vy: Math.sin(angle) * speed,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        size: 4 + Math.random() * 6,
        color: palette[Math.floor(Math.random() * palette.length)]!,
        life: 1,
      };
    });

    let dead = false;
    const unsubscribe = subscribe(() => {
      if (dead || !ctx.visible) return;
      context.clearRect(0, 0, width, height);

      let alive = 0;
      for (const piece of pieces) {
        if (piece.life <= 0) continue;
        alive += 1;
        piece.vy += 0.22; // gravity
        piece.vx *= 0.99; // drag
        piece.x += piece.vx;
        piece.y += piece.vy;
        piece.rot += piece.vr;
        if (piece.y > height + 20) piece.life = 0;

        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.rot);
        context.globalAlpha = Math.max(0, piece.life);
        context.fillStyle = piece.color;
        context.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
        context.restore();
      }
      context.globalAlpha = 1;

      if (alive === 0) {
        dead = true;
        unsubscribe();
        canvas.remove();
      }
    }, ctx.quality);

    return {
      destroy() {
        dead = true;
        unsubscribe();
        canvas.remove();
      },
    };
  },

  fallback(): void {
    // One-shot celebration — the fallback is simply not firing it.
  },
};
