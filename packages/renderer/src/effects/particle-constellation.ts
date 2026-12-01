import { subscribe } from "./ticker";
import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Drifting particles linked into a constellation — canvas 2D, no WebGL
 * (plan §10.3). Also powers the `particle-assemble` intro in Phase 5's
 * follow-up by accepting a `converge` option.
 */

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export const particleConstellation: EffectModule = {
  id: "particle-constellation",
  label: "Particle constellation",
  needsWebGL: false,
  targets: new Set(["section"]),

  mount(ctx: EffectContext): EffectHandle | null {
    const canvas = document.createElement("canvas");
    canvas.className = "pf-fx-canvas";
    canvas.setAttribute("aria-hidden", "true");
    ctx.host.appendChild(canvas);
    const context = canvas.getContext("2d");
    if (!context) {
      canvas.remove();
      return null;
    }

    const density = num(ctx.options, "density", 1);
    const speed = num(ctx.options, "speed", 1);
    const linkDistance = num(ctx.options, "linkDistance", 130);
    const dpr = ctx.quality === "eco" ? 1 : Math.min(window.devicePixelRatio || 1, 2);

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];

    const accent = getComputedStyle(ctx.host).getPropertyValue("--pf-color-accent").trim() || "#7c5cff";

    const seed = () => {
      width = Math.max(1, ctx.host.clientWidth);
      height = Math.max(1, ctx.host.clientHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const base = ctx.quality === "eco" ? 26 : 64;
      const count = Math.round(Math.min(140, ((width * height) / 18000) * density * (base / 64)));
      particles = Array.from({ length: Math.max(8, count) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35 * speed,
        vy: (Math.random() - 0.5) * 0.35 * speed,
      }));
    };
    seed();

    const observer = new ResizeObserver(() => seed());
    observer.observe(ctx.host);

    let last = 0;
    const unsubscribe = subscribe((now) => {
      if (!ctx.visible) return;
      const dt = Math.min(48, now - last || 16);
      last = now;

      context.clearRect(0, 0, width, height);

      for (const particle of particles) {
        particle.x += particle.vx * (dt / 16);
        particle.y += particle.vy * (dt / 16);
        if (particle.x < -8) particle.x = width + 8;
        if (particle.x > width + 8) particle.x = -8;
        if (particle.y < -8) particle.y = height + 8;
        if (particle.y > height + 8) particle.y = -8;
      }

      context.strokeStyle = accent;
      context.globalAlpha = 0.14;
      context.lineWidth = 1;
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i]!;
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j]!;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < linkDistance * linkDistance) {
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.stroke();
          }
        }
      }

      context.globalAlpha = 0.7;
      context.fillStyle = accent;
      for (const particle of particles) {
        context.beginPath();
        context.arc(particle.x, particle.y, 1.6, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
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
    ctx.host.classList.add("pf-fx-dots");
  },
};
