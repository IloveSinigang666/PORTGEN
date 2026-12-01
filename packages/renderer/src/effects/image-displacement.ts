import { acquire, buildProgram, FULLSCREEN_VERTEX } from "./webgl/context";
import { num, type EffectContext, type EffectModule, type EffectHandle } from "./types";

/**
 * Image displacement on hover (plan §10.3) — the riskiest effect in the
 * catalogue (plan risk 1): WebGL cannot upload a cross-origin image without
 * CORS headers, so the mount path detects a tainted canvas and falls back.
 *
 * Applies to the first project image inside the host.
 */

const FRAGMENT = `
precision mediump float;
uniform sampler2D u_image;
uniform vec2 u_mouse;
uniform float u_active;
uniform vec2 u_res;

void main() {
  vec2 uv = vec2(gl_FragCoord.x / u_res.x, 1.0 - gl_FragCoord.y / u_res.y);
  float dist = distance(uv, u_mouse);
  float ripple = smoothstep(0.0, 0.45, dist);
  float shift = (1.0 - ripple) * 0.014 * u_active;

  vec2 dir = normalize(uv - u_mouse + 0.0001);
  float r = texture2D(u_image, uv + dir * shift).r;
  float g = texture2D(u_image, uv).g;
  float b = texture2D(u_image, uv - dir * shift).b;
  float wave = sin((uv.x + uv.y) * 24.0 + u_active * 2.0) * 0.004 * u_active * (1.0 - ripple);
  gl_FragColor = vec4(r + wave, g + wave, b + wave, 1.0);
}
`;

export const imageDisplacement: EffectModule = {
  id: "image-displacement",
  label: "Image displacement",
  needsWebGL: true,
  targets: new Set(["images", "section"]),

  mount(ctx: EffectContext): EffectHandle | null {
    const image = ctx.host.querySelector<HTMLImageElement>(".pf-card__image");
    if (!image || !image.complete || image.naturalWidth === 0) return null;

    const wrapper = image.parentElement;
    if (!wrapper) return null;

    const canvas = document.createElement("canvas");
    canvas.className = "pf-fx-displacement";
    canvas.setAttribute("aria-hidden", "true");

    const slot = acquire(canvas);
    if (!slot) {
      return null;
    }
    const { gl } = slot;
    const program = buildProgram(gl, FULLSCREEN_VERTEX, FRAGMENT);
    if (!program) {
      slot.release();
      return null;
    }

    // CORS check (plan §10.6): drawing then reading throws on tainted canvases.
    const textureCanvas = document.createElement("canvas");
    textureCanvas.width = Math.min(1024, image.naturalWidth);
    textureCanvas.height = Math.min(1024, image.naturalHeight);
    const textureContext = textureCanvas.getContext("2d");
    if (!textureContext) {
      slot.release();
      return null;
    }
    try {
      textureContext.drawImage(image, 0, 0, textureCanvas.width, textureCanvas.height);
      textureContext.getImageData(0, 0, 1, 1);
    } catch {
      slot.release(); // tainted — the export report will surface this too
      return null;
    }

    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textureCanvas);

    const uRes = gl.getUniformLocation(program, "u_res");
    const uMouse = gl.getUniformLocation(program, "u_mouse");
    const uActive = gl.getUniformLocation(program, "u_active");

    canvas.width = image.clientWidth;
    canvas.height = image.clientHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);

    wrapper.style.position = wrapper.style.position || "relative";
    wrapper.appendChild(canvas);
    canvas.style.opacity = "0";

    let active = 0;
    let mouse = { x: 0.5, y: 0.5 };
    let raf = 0;

    const draw = () => {
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uActive, active);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const enter = () => {
      active = 1;
      canvas.style.opacity = "1";
      image.style.opacity = "0";
      raf = window.requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      const rect = image.getBoundingClientRect();
      mouse = {
        x: (event.clientX - rect.left) / rect.width,
        y: 1 - (event.clientY - rect.top) / rect.height,
      };
      if (raf) window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(draw);
    };
    const leave = () => {
      active = 0;
      draw();
      window.setTimeout(() => {
        canvas.style.opacity = "0";
        image.style.opacity = "";
      }, 220);
    };

    wrapper.addEventListener("pointerenter", enter);
    wrapper.addEventListener("pointermove", move, { passive: true });
    wrapper.addEventListener("pointerleave", leave);

    return {
      destroy() {
        wrapper.removeEventListener("pointerenter", enter);
        wrapper.removeEventListener("pointermove", move);
        wrapper.removeEventListener("pointerleave", leave);
        if (raf) window.cancelAnimationFrame(raf);
        gl.deleteProgram(program);
        gl.deleteTexture(texture);
        gl.deleteBuffer(buffer);
        slot.release();
        canvas.remove();
        image.style.opacity = "";
      },
    };
  },

  fallback(ctx: EffectContext): void {
    // CSS hover treatment is already built into .pf-card__image via the card.
    ctx.host.classList.add("pf-fx-displacement-fallback");
  },
};
