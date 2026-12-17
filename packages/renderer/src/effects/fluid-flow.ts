import { acquire, buildProgram, FULLSCREEN_VERTEX } from "./webgl/context";
import { subscribe } from "./ticker";
import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Fluid flow (plan §10.3b): a WebGL liquid gradient — domain-warped fbm
 * noise bending two warped layers into each other, so the colours swirl like
 * ink instead of scrolling. Heavier than the static mesh: one WebGL slot and
 * a 4-octave fbm per pixel, so it budgets against maxConcurrent.
 * Fallback: the CSS animated gradient (`.pf-fx-gradient`).
 */

const FRAGMENT = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_a;
uniform vec3 u_b;
uniform vec3 u_c;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p *= 2.02;
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  vec2 p = uv * 3.0;

  vec2 q = vec2(fbm(p), fbm(p + vec2(5.2, 1.3)));
  vec2 r = vec2(
    fbm(p + 3.5 * q + vec2(1.7, 9.2) + 0.15 * u_time),
    fbm(p + 3.5 * q + vec2(8.3, 2.8) + 0.12 * u_time)
  );
  float f = fbm(p + 3.0 * r);

  vec3 col = mix(u_a, u_b, smoothstep(0.25, 0.95, f));
  col = mix(col, u_c, smoothstep(0.55, 1.0, length(q)) * 0.55);

  // Ease the top edge back toward the background so headings stay readable.
  col = mix(u_a, col, 0.55 + 0.45 * smoothstep(0.0, 0.55, uv.y));

  gl_FragColor = vec4(col, 1.0);
}
`;

function hexToRgb(hex: string): [number, number, number] | null {
  const full = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!full) return null;
  const int = Number.parseInt(full[1]!, 16);
  return [((int >> 16) & 255) / 255, ((int >> 8) & 255) / 255, (int & 255) / 255];
}

function cssColor(host: HTMLElement, token: string, fallback: [number, number, number]): [number, number, number] {
  const raw = getComputedStyle(host).getPropertyValue(token).trim();
  return hexToRgb(raw) ?? fallback;
}

export const fluidFlow: EffectModule = {
  id: "fluid-flow",
  label: "Fluid flow",
  needsWebGL: true,
  targets: new Set(["viewport"]),

  mount(ctx: EffectContext): EffectHandle | null {
    const canvas = document.createElement("canvas");
    canvas.className = "pf-fx-canvas pf-fx-canvas-fixed";
    canvas.setAttribute("aria-hidden", "true");
    ctx.host.appendChild(canvas);

    const slot = acquire(canvas);
    if (!slot) {
      canvas.remove();
      return null;
    }
    const { gl } = slot;

    const program = buildProgram(gl, FULLSCREEN_VERTEX, FRAGMENT);
    if (!program) {
      slot.release();
      canvas.remove();
      return null;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uA = gl.getUniformLocation(program, "u_a");
    const uB = gl.getUniformLocation(program, "u_b");
    const uC = gl.getUniformLocation(program, "u_c");

    const speed = num(ctx.options, "speed", 1);
    const a = cssColor(ctx.host, "--pf-color-bg", [0.04, 0.04, 0.06]);
    const b = cssColor(ctx.host, "--pf-color-accent", [0.23, 0.51, 0.96]);
    const c = cssColor(ctx.host, "--pf-color-accent-2", [0.13, 0.83, 0.93]);
    gl.uniform3fv(uA, a);
    gl.uniform3fv(uB, b);
    gl.uniform3fv(uC, c);

    // Half resolution in eco: the liquid look survives, the fill cost halves.
    const dpr = ctx.quality === "eco" ? 0.66 : Math.min(window.devicePixelRatio || 1, 1.75);

    const resize = () => {
      const width = Math.max(1, Math.round(ctx.host.clientWidth * dpr));
      const height = Math.max(1, Math.round(ctx.host.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };
    resize();

    const observer = new ResizeObserver(() => resize());
    observer.observe(ctx.host);

    let start = Number.NaN;
    const unsubscribe = subscribe((now) => {
      if (!ctx.visible) return;
      if (Number.isNaN(start)) start = now;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, ((now - start) / 1000) * speed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }, ctx.quality);

    return {
      destroy() {
        unsubscribe();
        observer.disconnect();
        gl.deleteProgram(program);
        gl.deleteBuffer(buffer);
        slot.release();
        canvas.remove();
      },
    };
  },

  fallback(ctx: EffectContext): void {
    ctx.host.classList.add("pf-fx-gradient");
  },
};
