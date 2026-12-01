/**
 * WebGL context slot (plan §10.7 / rule R10).
 *
 * Mobile browsers silently drop WebGL contexts past ~8–16 live contexts, and
 * the intro shader + a hero shader would otherwise hold two. One context is
 * alive at a time: the second acquirer gets `null` and uses its fallback.
 * `pf:intro-done` triggers a handoff via release().
 */

export interface GlSlot {
  gl: WebGL2RenderingContext | WebGLRenderingContext;
  isWebGL2: boolean;
  release(): void;
}

let current: GlSlot | null = null;
let probeCache: boolean | null = null;

export function webglSupported(): boolean {
  if (probeCache !== null) return probeCache;
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    probeCache = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    probeCache = false;
  }
  return probeCache;
}

/** True when a context is free or (only) the intro is still holding it. */
export function slotAvailable(): boolean {
  return current === null;
}

export function acquire(canvas: HTMLCanvasElement): GlSlot | null {
  if (current) return null;

  let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
  let isWebGL2 = true;
  try {
    gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
    }) as WebGL2RenderingContext | null;
    if (!gl) {
      isWebGL2 = false;
      gl = canvas.getContext("webgl") as WebGLRenderingContext | null;
    }
  } catch {
    gl = null;
  }
  if (!gl) return null;

  const slot: GlSlot = {
    gl,
    isWebGL2,
    release() {
      if (current !== slot) return;
      current = null;
      // Lose the context explicitly so mobile can reclaim the memory.
      const lose = gl!.getExtension("WEBGL_lose_context");
      lose?.loseContext();
    },
  };

  current = slot;
  return slot;
}

/** Compiles a program; returns null on any failure (callers fall back). */
export function buildProgram(
  gl: WebGL2RenderingContext | WebGLRenderingContext,
  vertexSource: string,
  fragmentSource: string,
): WebGLProgram | null {
  const compile = (type: number, source: string): WebGLShader | null => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vertex = compile(gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertex || !fragment) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export const FULLSCREEN_VERTEX = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;
