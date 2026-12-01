import { acquire, buildProgram, FULLSCREEN_VERTEX } from "./webgl/context";
import { subscribe } from "./ticker";
import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Animated WebGL gradient mesh — the hero/intro background (plan §10.3).
 * Fallback: the CSS animated gradient (`.pf-fx-gradient`).
 */

const FRAGMENT = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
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
  gl_FragColor = vec4(col, 1.0);
}
`;

function hexToRgb(hex: string): [number, number, number] | null {
  const short = /^#([0-9a-f]{3})$/i.exec(hex);
  if (short) {
    return [
      Number.parseInt(short[1]![0]! + short[1]![0]!, 16) / 255,
      Number.parseInt(short[1]![1]! + short[1]![1]!, 16) / 255,
      Number.parseInt(short[1]![2]! + short[1]![2]!, 16) / 255,
    ];
  }
  const full = /^#([0-9a-f]{6})$/i.exec(hex);
  if (full) {
    const int = Number.parseInt(full[1]!, 16);
    return [((int >> 16) & 255) / 255, ((int >> 8) & 255) / 255, (int & 255) / 255];
  }
  return null;
}

function cssColor(host: HTMLElement, token: string, fallback: [number, number, number]): [number, number, number] {
  const raw = getComputedStyle(host).getPropertyValue(token).trim();
  return hexToRgb(raw) ?? fallback;
}

export const shaderGradient: EffectModule = {
  id: "shader-gradient-mesh",
  label: "Shader gradient mesh",
  needsWebGL: true,
  targets: new Set(["section"]),

  mount(ctx: EffectContext): EffectHandle | null {
    const canvas = document.createElement("canvas");
    canvas.className = "pf-fx-canvas";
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
    const b = cssColor(ctx.host, "--pf-color-accent", [0.49, 0.36, 1]);
    const c = cssColor(ctx.host, "--pf-color-accent-2", [0.13, 0.83, 0.93]);
    gl.uniform3fv(uA, a);
    gl.uniform3fv(uB, b);
    gl.uniform3fv(uC, c);

    const dpr = ctx.quality === "eco" ? 1 : Math.min(window.devicePixelRatio || 1, 2);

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
