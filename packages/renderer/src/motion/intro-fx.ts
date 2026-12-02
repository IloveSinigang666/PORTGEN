import { acquire, buildProgram, FULLSCREEN_VERTEX } from "../effects/webgl/context";
import { subscribe } from "../effects/ticker";

/**
 * FX-driven intro presets (plan §9.2 Phase-5 completion).
 *
 * The two WebGL/canvas presets mount INTO the intro overlay and hand their
 * exit to the normal reveal path: `outro()` runs the dissolve/scatter, then
 * the regular `pf-intro--revealing` → `pf-intro--hidden` sequence completes.
 *
 * Every failure mode degrades to the minimal fade: no WebGL slot, no 2D
 * context, or any throw → `mountIntroFx` returns null and `initIntro` keeps
 * its plain CSS path (§9.3 safety nets untouched).
 */

export interface IntroFxHandle {
  /** Runs the exit animation; resolves when the canvas can be dropped. */
  outro(): Promise<void>;
  /** Idempotent — safe to call twice (reveal path + unmount cleanup). */
  destroy(): void;
}

export type IntroFxPreset = "shader-reveal" | "particle-assemble";

export function isIntroFxPreset(preset: string): preset is IntroFxPreset {
  return preset === "shader-reveal" || preset === "particle-assemble";
}

export function mountIntroFx(
  overlay: HTMLElement,
  preset: IntroFxPreset,
  cleanups: Array<() => void>,
): IntroFxHandle | null {
  try {
    const fx = preset === "shader-reveal" ? mountShaderReveal(overlay) : mountParticleAssemble(overlay);
    if (!fx) return null;
    cleanups.push(() => fx.destroy());
    return fx;
  } catch {
    return null;
  }
}

function accentColor(host: HTMLElement): string {
  return getComputedStyle(host).getPropertyValue("--pf-color-accent").trim() || "#7c5cff";
}

function hexToRgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  const full = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!full) return fallback;
  const int = Number.parseInt(full[1]!, 16);
  return [((int >> 16) & 255) / 255, ((int >> 8) & 255) / 255, (int & 255) / 255];
}

function appendFxCanvas(overlay: HTMLElement, webgl: boolean): { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D | null } | null {
  const canvas = document.createElement("canvas");
  canvas.className = "pf-intro-fx-canvas";
  canvas.setAttribute("aria-hidden", "true");
  overlay.prepend(canvas);
  const context = webgl ? null : canvas.getContext("2d");
  if (!webgl && !context) {
    canvas.remove();
    return null;
  }
  return { canvas, context };
}

/* ------------------------------ shader reveal ----------------------------- */

const INTRO_FRAGMENT = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_dissolve;
uniform vec3 u_a;
uniform vec3 u_b;
uniform vec3 u_c;

vec3 hash3(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)),
           dot(p, vec3(269.5, 183.3, 246.1)),
           dot(p, vec3(113.5, 271.9, 124.6)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float noise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash3(i + vec3(0,0,0)).x, hash3(i + vec3(1,0,0)).x, u.x),
        mix(hash3(i + vec3(0,1,0)).x, hash3(i + vec3(1,1,0)).x, u.x), u.y),
    mix(mix(hash3(i + vec3(0,0,1)).x, hash3(i + vec3(1,0,1)).x, u.x),
        mix(hash3(i + vec3(0,1,1)).x, hash3(i + vec3(1,1,1)).x, u.x), u.y),
    u.z);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  float n = noise(vec3(uv * 2.2, u_time * 0.12));
  float m = noise(vec3(uv * 3.6 + 7.0, u_time * 0.09 + 4.0));
  vec3 col = mix(u_a, u_b, smoothstep(0.15, 0.85, n));
  col = mix(col, u_c, smoothstep(0.35, 0.78, m) * 0.55);
  float edge = noise(vec3(uv * 4.5, 42.0));
  float a = 1.0 - smoothstep(u_dissolve * 1.25 - 0.12, u_dissolve * 1.25 + 0.12, edge);
  gl_FragColor = vec4(col * a, a);
}
`;

function mountShaderReveal(overlay: HTMLElement): IntroFxHandle | null {
  const result = appendFxCanvas(overlay, true);
  if (!result) return null;
  const { canvas } = result;

  const slot = acquire(canvas);
  if (!slot) {
    canvas.remove();
    return null;
  }
  const { gl } = slot;

  const program = buildProgram(gl, FULLSCREEN_VERTEX, INTRO_FRAGMENT);
  if (!program) {
    slot.release();
    canvas.remove();
    return null;
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, "u_res");
  const uTime = gl.getUniformLocation(program, "u_time");
  const uDissolve = gl.getUniformLocation(program, "u_dissolve");
  const uA = gl.getUniformLocation(program, "u_a");
  const uB = gl.getUniformLocation(program, "u_b");
  const uC = gl.getUniformLocation(program, "u_c");

  const styles = getComputedStyle(overlay);
  const a = hexToRgb(styles.getPropertyValue("--pf-color-bg"), [0.04, 0.04, 0.06]);
  const b = hexToRgb(styles.getPropertyValue("--pf-color-accent"), [0.49, 0.36, 1]);
  const c = hexToRgb(styles.getPropertyValue("--pf-color-accent-2"), [0.13, 0.83, 0.93]);
  gl.uniform3fv(uA, a);
  gl.uniform3fv(uB, b);
  gl.uniform3fv(uC, c);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const resize = () => {
    const width = Math.max(1, Math.round(overlay.clientWidth * dpr));
    const height = Math.max(1, Math.round(overlay.clientHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  };
  resize();
  const observer = new ResizeObserver(() => resize());
  observer.observe(overlay);

  let dissolve = 0;
  let start = Number.NaN;
  const unsubscribe = subscribe((now) => {
    if (Number.isNaN(start)) start = now;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.uniform1f(uDissolve, dissolve);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }, "full");

  return {
    outro() {
      return new Promise((resolve) => {
        const t0 = performance.now();
        const duration = 650;
        const step = (now: number) => {
          const t = Math.min(1, (now - t0) / duration);
          dissolve = 1 - Math.pow(1 - t, 2);
          if (t < 1) window.requestAnimationFrame(step);
          else resolve();
        };
        window.requestAnimationFrame(step);
      });
    },
    destroy() {
      unsubscribe();
      observer.disconnect();
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
      slot.release();
      canvas.remove();
    },
  };
}

/* ---------------------------- particle assemble --------------------------- */

interface AssemblyParticle {
  x: number;
  y: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
}

/** Samples the first grapheme of the name into normalized (0..1) points. */
function sampleGlyphPoints(letter: string, max: number): Array<{ x: number; y: number }> {
  const off = document.createElement("canvas");
  off.width = 220;
  off.height = 220;
  const ctx = off.getContext("2d");
  if (!ctx) return [];
  ctx.fillStyle = "#000";
  ctx.font = `900 170px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(letter, 110, 110);

  const { data } = ctx.getImageData(0, 0, 220, 220);
  const points: Array<{ x: number; y: number }> = [];
  const stride = 5;
  for (let y = 0; y < 220; y += stride) {
    for (let x = 0; x < 220; x += stride) {
      if (data[(y * 220 + x) * 4 + 3]! > 128) {
        points.push({ x: x / 220, y: y / 220 });
      }
    }
  }
  // Thin to `max` by even strides so the glyph density stays uniform.
  if (points.length > max) {
    const kept: Array<{ x: number; y: number }> = [];
    const step = points.length / max;
    for (let i = 0; i < max; i += 1) kept.push(points[Math.floor(i * step)]!);
    return kept;
  }
  return points;
}

function mountParticleAssemble(overlay: HTMLElement): IntroFxHandle | null {
  const result = appendFxCanvas(overlay, false);
  if (!result || !result.context) return null;
  const { canvas } = result;
  const context = result.context;

  const name = overlay.querySelector<HTMLElement>(".pf-intro__name")?.textContent?.trim() ?? "";
  const letter = (name[0] ?? "★").toUpperCase();
  const accent = accentColor(overlay);
  const cores = navigator.hardwareConcurrency ?? 8;
  const weak = cores < 4;
  const dpr = weak ? 1 : Math.min(window.devicePixelRatio || 1, 2);

  let width = 1;
  let height = 1;
  let particles: AssemblyParticle[] = [];
  let scatterAlpha = 1;
  let scattered = false;
  const mountTime = performance.now();

  const seed = () => {
    width = Math.max(1, overlay.clientWidth);
    height = Math.max(1, overlay.clientHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const points = sampleGlyphPoints(letter, weak ? 140 : 320);
    const size = Math.min(width, height) * 0.62;
    const offsetX = (width - size) / 2;
    const offsetY = (height - size) / 2;

    particles = points.map((point) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      tx: offsetX + point.x * size,
      ty: offsetY + point.y * size,
      vx: 0,
      vy: 0,
    }));

    // No glyph targets (empty name, tainted canvas) → gentle drift field.
    if (particles.length === 0) {
      const count = weak ? 36 : 72;
      particles = Array.from({ length: count }, () => {
        const x = Math.random() * width;
        const y = Math.random() * height;
        return { x, y, tx: x, ty: y, vx: 0, vy: 0 };
      });
    }
  };
  seed();
  const observer = new ResizeObserver(() => {
    if (!scattered) seed();
  });
  observer.observe(overlay);

  let last = 0;
  const unsubscribe = subscribe((now) => {
    const dt = Math.min(48, now - last || 16);
    last = now;
    context.clearRect(0, 0, width, height);

    const converging = !scattered;
    const t = Math.min(1, (now - mountTime) / 1100);

    for (const particle of particles) {
      if (converging) {
        // Ease toward the glyph target; a touch of sway keeps it alive.
        const pull = 0.02 + 0.05 * t;
        particle.x += (particle.tx - particle.x) * pull * (dt / 16);
        particle.y += (particle.ty - particle.y) * pull * (dt / 16);
        particle.x += Math.sin(now / 420 + particle.ty) * 0.3;
        particle.y += Math.cos(now / 380 + particle.tx) * 0.3;
      } else {
        particle.x += particle.vx * (dt / 16);
        particle.y += particle.vy * (dt / 16);
      }
    }

    context.fillStyle = accent;
    context.globalAlpha = 0.75 * scatterAlpha;
    for (const particle of particles) {
      context.beginPath();
      context.arc(particle.x, particle.y, 1.8, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 0.1 * scatterAlpha;
    context.strokeStyle = accent;
    context.lineWidth = 1;
    for (let i = 0; i < particles.length; i += 1) {
      const a = particles[i]!;
      for (let j = i + 1; j < Math.min(i + 6, particles.length); j += 1) {
        const b = particles[j]!;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        if (dx * dx + dy * dy < 3600) {
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
        }
      }
    }
    context.globalAlpha = 1;
  }, "full");

  let raf = 0;

  return {
    outro() {
      return new Promise((resolve) => {
        scattered = true;
        const cx = width / 2;
        const cy = height / 2;
        for (const particle of particles) {
          const dx = particle.x - cx;
          const dy = particle.y - cy;
          const dist = Math.max(24, Math.hypot(dx, dy));
          particle.vx = (dx / dist) * (6 + Math.random() * 7);
          particle.vy = (dy / dist) * (6 + Math.random() * 7);
        }
        const t0 = performance.now();
        const duration = 550;
        const step = (now: number) => {
          const t = Math.min(1, (now - t0) / duration);
          scatterAlpha = 1 - t;
          if (t < 1) raf = window.requestAnimationFrame(step);
          else resolve();
        };
        raf = window.requestAnimationFrame(step);
      });
    },
    destroy() {
      unsubscribe();
      observer.disconnect();
      window.cancelAnimationFrame(raf);
      canvas.remove();
    },
  };
}
