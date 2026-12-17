import { subscribe } from "./ticker";
import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * 3D starfield (plan §10.3b): depth particles flying toward the viewer on a
 * 2D canvas — perspective projection with per-star z, wrapping as stars pass
 * the camera. Canvas 2D rather than WebGL, but it still counts against the
 * heavy budget (per-frame draw calls for ~180 stars).
 */
export const starfield3d: EffectModule = {
  id: "starfield-3d",
  label: "3D starfield",
  needsWebGL: false,
  targets: new Set(["viewport"]),

  mount(ctx: EffectContext): EffectHandle | null {
    const canvas = document.createElement("canvas");
    canvas.className = "pf-fx-canvas pf-fx-canvas-fixed";
    canvas.setAttribute("aria-hidden", "true");
    ctx.host.appendChild(canvas);

    const surface = canvas.getContext("2d");
    if (!surface) {
      canvas.remove();
      return null;
    }

    const starCount = ctx.quality === "eco" ? 90 : 180;
    const speed = num(ctx.options, "speed", 1);
    const starColor =
      getComputedStyle(ctx.host).getPropertyValue("--pf-color-fg").trim() || "#f5f5f7";

    interface Star {
      x: number; // -1..1 (screen-space fraction at z = 1)
      y: number;
      z: number; // 1 (far) → 0 (at the camera)
    }

    let width = 1;
    let height = 1;
    const spawn = (atZ?: number): Star => ({
      x: Math.random() * 2 - 1,
      y: Math.random() * 2 - 1,
      z: atZ ?? 0.1 + Math.random() * 0.9,
    });
    const stars: Star[] = Array.from({ length: starCount }, () => spawn());

    const resize = () => {
      const dpr = ctx.quality === "eco" ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(ctx.host.clientWidth * dpr));
      height = Math.max(1, Math.round(ctx.host.clientHeight * dpr));
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    const observer = new ResizeObserver(() => resize());
    observer.observe(ctx.host);

    let last = Number.NaN;
    const unsubscribe = subscribe((now) => {
      if (!ctx.visible) return;
      if (Number.isNaN(last)) last = now;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;

      surface.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const scale = Math.min(width, height) * 0.9;

      for (const star of stars) {
        star.z -= dt * 0.25 * speed;
        if (star.z <= 0.03) {
          Object.assign(star, spawn(1));
          continue;
        }
        const k = scale / star.z;
        const px = cx + star.x * k;
        const py = cy + star.y * k;
        if (px < 0 || px > width || py < 0 || py > height) continue;

        // Nearer stars are larger, brighter and stretched into streaks.
        const near = 1 - star.z;
        const size = 0.4 + near * 2.2;
        surface.globalAlpha = Math.min(1, 0.25 + near * 0.85);
        surface.fillStyle = starColor;
        surface.beginPath();
        surface.ellipse(px, py, size * (1 + near * 2.5), size, Math.atan2(star.y, star.x), 0, Math.PI * 2);
        surface.fill();
      }
      surface.globalAlpha = 1;
    }, ctx.quality);

    return {
      destroy() {
        unsubscribe();
        observer.disconnect();
        canvas.remove();
      },
    };
  },

  fallback(): void {
    // Without a 2D surface there is nothing to draw; the page stays clean.
  },
};
