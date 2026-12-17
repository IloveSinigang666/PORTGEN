import { subscribe } from "./ticker";
import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Rain / snow (plan §10.3): looping canvas weather over the whole page.
 * Both ids share this factory — rain draws falling streaks with wind, snow
 * draws slow drifting flakes with sway.
 */

interface Flake {
  x: number;
  y: number;
  speed: number;
  drift: number;
  phase: number;
  size: number;
}

function makeWeather(kind: "rain" | "snow"): EffectModule {
  return {
    id: kind,
    label: kind === "rain" ? "Rain" : "Snow",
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

      const snow = kind === "snow";
      const density = num(ctx.options, "density", 1);
      const speed = num(ctx.options, "speed", 1);
      const wind = num(ctx.options, "wind", snow ? 0 : 0.15);
      const dpr = ctx.quality === "eco" ? 1 : Math.min(window.devicePixelRatio || 1, 2);

      const accent = getComputedStyle(document.documentElement).getPropertyValue("--pf-color-accent").trim();
      const color = snow
        ? getComputedStyle(document.documentElement).getPropertyValue("--pf-color-fg").trim() || "#ffffff"
        : accent || "#3b82f6";

      let width = 1;
      let height = 1;
      let flakes: Flake[] = [];

      const seed = () => {
        width = Math.max(1, window.innerWidth);
        height = Math.max(1, window.innerHeight);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        context.setTransform(dpr, 0, 0, dpr, 0, 0);

        const base = ctx.quality === "eco" ? 60 : 120;
        const count = Math.round(Math.min(300, base * density * (snow ? 0.8 : 1)));
        flakes = Array.from({ length: Math.max(10, count) }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          speed: (snow ? 0.6 + Math.random() * 0.9 : 7 + Math.random() * 6) * speed,
          drift: snow ? 0.4 + Math.random() * 0.8 : wind,
          phase: Math.random() * Math.PI * 2,
          size: snow ? 1.4 + Math.random() * 2.4 : 1,
        }));
      };
      seed();

      const observer = new ResizeObserver(seed);
      observer.observe(document.body);

      let last = 0;
      const unsubscribe = subscribe((now) => {
        if (!ctx.visible) return;
        const dt = Math.min(48, now - last || 16);
        last = now;
        context.clearRect(0, 0, width, height);

        context.strokeStyle = color;
        context.fillStyle = color;

        for (const flake of flakes) {
          flake.y += flake.speed * (dt / 16);
          if (snow) {
            flake.phase += 0.02 * (dt / 16);
            flake.x += Math.sin(flake.phase) * flake.drift;
          } else {
            flake.x += flake.drift * (dt / 16);
          }

          if (flake.y > height + 8) {
            flake.y = -8;
            flake.x = Math.random() * width;
          }
          if (flake.x > width + 8) flake.x = -8;
          if (flake.x < -8) flake.x = width + 8;

          if (snow) {
            context.globalAlpha = 0.55 + Math.random() * 0.3;
            context.beginPath();
            context.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
            context.fill();
          } else {
            context.globalAlpha = 0.35;
            context.lineWidth = 1;
            context.beginPath();
            context.moveTo(flake.x, flake.y);
            context.lineTo(flake.x - flake.drift * 2, flake.y - flake.speed * 0.6);
            context.stroke();
          }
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

    fallback(): void {
      // Weather is ambience — the fallback is a clear sky.
    },
  };
}

export const rain: EffectModule = makeWeather("rain");
export const snow: EffectModule = makeWeather("snow");
