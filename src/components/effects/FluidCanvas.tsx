"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";

const Pause = createContext<(paused: boolean) => void>(() => {});
export const useFluidPause = () => useContext(Pause);

export function FluidProvider({ children }: { children: React.ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <Pause.Provider value={setPaused}>
      <FluidCanvas paused={paused} />
      {children}
    </Pause.Provider>
  );
}

const vertex = `#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`;

// RG holds signed velocity around 0.0, B holds dye density in [0, 1].
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D field;
uniform vec4 stroke;
uniform float aspect;
uniform bool displayPass;
uniform vec3 baseColor;
uniform vec3 ringColor;
void main(){
  vec3 state=texture(field,uv).rgb;
  if(displayPass){
    float d=clamp(state.b,0.,1.);
    float mask=smoothstep(.02,.12,d);
    float edge=smoothstep(.30,.58,d)*(1.-smoothstep(.58,.84,d));
    vec3 rgb=clamp(mix(baseColor,ringColor,edge*.65),0.,.90);
    // Never display dye outside the pointer neighborhood, even if a driver saturates the field.
    float radius=length((uv-stroke.xy)*vec2(aspect,1.));
    float locality=1.-smoothstep(.09,.22,radius);
    float alpha=clamp(d*.09*mask*locality,0.,.10);
    color=vec4(rgb*alpha,alpha);
    return;
  }
  vec2 ratio=vec2(aspect,1.);
  vec2 v=clamp(state.rg,-2.,2.);
  vec3 old=texture(field,clamp(uv-v*.045/ratio,0.,1.)).rgb;
  vec2 d=(uv-stroke.xy)*ratio;
  float weight=exp(-dot(d,d)*260.);
  float activePointer=step(0.,stroke.x)*step(0.,stroke.y);
  float energy=min(1.,length(stroke.zw)*45.)*activePointer;
  vec2 swirl=vec2(-d.y,d.x)*2.5;
  vec2 nextV=clamp(old.rg*.88+weight*activePointer*(stroke.zw*2.2+swirl*energy),-1.5,1.5);
  float decayed=max(0.,old.b*.86-.008);
  float nextB=clamp(max(decayed,weight*energy),0.,1.);
  if(nextB<.004) nextB=0.;
  color=vec4(nextV,nextB,1.);
}`;

function isLightTheme() {
  return document.documentElement.dataset.theme === "light";
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function start(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
    powerPreference: "low-power",
  });
  if (!gl) return;

  // Verify required WebGL2 float render-target support before creating FBOs.
  const hasColorFloat = gl.getExtension("EXT_color_buffer_float");
  if (!hasColorFloat) {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    canvas.width = 1;
    canvas.height = 1;
    return;
  }
  // RGBA16F filtering is core in WebGL2. Some drivers only expose the float alias.
  const linear =
    gl.getExtension("OES_texture_half_float_linear") ||
    gl.getExtension("OES_texture_float_linear");
  const filter = linear ? gl.LINEAR : gl.NEAREST;

  const vert = compileShader(gl, gl.VERTEX_SHADER, vertex);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragment);
  if (!vert || !frag) {
    if (vert) gl.deleteShader(vert);
    if (frag) gl.deleteShader(frag);
    return;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return;
  }
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }

  gl.useProgram(program);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const stroke = uniform("stroke"),
    display = uniform("displayPass"),
    aspect = uniform("aspect"),
    field = uniform("field"),
    baseColor = uniform("baseColor"),
    ringColor = uniform("ringColor");

  gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(field, 0);

  const buffers: { tex: WebGLTexture; fb: WebGLFramebuffer }[] = [];
  for (let i = 0; i < 2; i++) {
    const tex = gl.createTexture(),
      fb = gl.createFramebuffer();
    if (!tex || !fb) {
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(fb);
      clearScreenOnly();
      cleanupResources();
      return;
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      tex,
      0,
    );
    buffers.push({ tex, fb });
  }
  const mobile = matchMedia("(max-width:1023px), (pointer:coarse)");

  let frame = 0,
    last = 0,
    until = 0,
    x = -1,
    y = -1,
    dx = 0,
    dy = 0,
    disabled = false;

  function syncThemeUniforms() {
    if (isLightTheme()) {
      gl!.uniform3f(baseColor, 0.36, 0.36, 0.36);
      gl!.uniform3f(ringColor, 0.72, 0.15, 0.22);
    } else {
      gl!.uniform3f(baseColor, 0.57, 0.57, 0.57);
      gl!.uniform3f(ringColor, 0.88, 0.24, 0.31);
    }
  }

  function clearFields() {
    for (const { fb } of buffers) {
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, fb);
      gl!.clearColor(0, 0, 0, 1);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
    }
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
  }

  function clearScreenOnly() {
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
  }

  function cleanupResources() {
    buffers.forEach(({ tex, fb }) => {
      gl!.deleteTexture(tex);
      gl!.deleteFramebuffer(fb);
    });
    gl!.deleteProgram(program);
  }

  function resize() {
    if (disabled || gl!.isContextLost()) return;
    const vw = Math.max(1, innerWidth);
    const vh = Math.max(1, innerHeight);
    const scale =
      Math.min(
        devicePixelRatio,
        mobile.matches ? 1.125 : 1.5,
        1600 / vw,
        1200 / vh,
      ) * 0.35;
    const w = (canvas.width = Math.max(1, Math.ceil(vw * scale)));
    const h = (canvas.height = Math.max(1, Math.ceil(vh * scale)));
    gl!.viewport(0, 0, w, h);
    gl!.uniform1f(aspect, w / h);
    syncThemeUniforms();
    for (const { tex, fb } of buffers) {
      gl!.bindTexture(gl!.TEXTURE_2D, tex);
      gl!.texImage2D(
        gl!.TEXTURE_2D,
        0,
        gl!.RGBA16F,
        w,
        h,
        0,
        gl!.RGBA,
        gl!.HALF_FLOAT,
        null,
      );
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, fb);
      if (
        gl!.checkFramebufferStatus(gl!.FRAMEBUFFER) !== gl!.FRAMEBUFFER_COMPLETE
      ) {
        disabled = true;
        clearScreenOnly();
        canvas.width = 1;
        canvas.height = 1;
        return;
      }
      gl!.clearColor(0, 0, 0, 1);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
    }
    clearScreenOnly();
  }

  function draw(t: number) {
    frame = 0;
    if (disabled || document.hidden || gl!.isContextLost()) {
      clearScreenOnly();
      return;
    }
    if (t > until) {
      x = -1;
      y = -1;
      dx = dy = 0;
      clearFields();
      return;
    }
    frame = requestAnimationFrame(draw);
    if (t - last < (mobile.matches ? 15 : 30)) return;
    last = t;
    gl!.uniform4f(stroke, x, y, dx, dy);
    dx = dy = 0;
    for (let pass = 0; pass < 2; pass++) {
      const targetFb = pass ? null : buffers[1].fb;
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, targetFb);
      if (targetFb) {
        if (
          gl!.checkFramebufferStatus(gl!.FRAMEBUFFER) !==
          gl!.FRAMEBUFFER_COMPLETE
        ) {
          disabled = true;
          stop();
          return;
        }
      } else {
        gl!.clearColor(0, 0, 0, 0);
        gl!.clear(gl!.COLOR_BUFFER_BIT);
      }
      gl!.activeTexture(gl!.TEXTURE0);
      gl!.bindTexture(gl!.TEXTURE_2D, buffers[pass].tex);
      gl!.uniform1i(display, pass);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }
    buffers.reverse();
  }

  function move(e: PointerEvent | Touch) {
    if (disabled || document.hidden || innerWidth <= 0 || innerHeight <= 0)
      return;
    const u = Math.min(1, Math.max(0, e.clientX / innerWidth));
    const v = Math.min(1, Math.max(0, 1 - e.clientY / innerHeight));
    if (x >= 0) {
      dx = Math.max(
        -0.25,
        Math.min(0.25, dx + ((u - x) * innerWidth) / innerHeight),
      );
      dy = Math.max(-0.25, Math.min(0.25, dy + (v - y)));
    }
    x = u;
    y = v;
    until = performance.now() + (mobile.matches ? 520 : 850);
    if (!frame) frame = requestAnimationFrame(draw);
  }

  // Browsers cancel touch pointer events when native vertical panning starts.
  function pointer(e: PointerEvent) {
    if (e.isPrimary) move(e);
  }
  function touch(e: TouchEvent) {
    if (
      e.touches.length === 1 &&
      !(e.target instanceof Element && e.target.closest("[data-pause-fluid]"))
    )
      move(e.touches[0]);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    x = -1;
    y = -1;
    dx = dy = 0;
    if (!gl!.isContextLost()) {
      if (disabled) clearScreenOnly();
      else clearFields();
    }
  }

  function onThemeChange() {
    if (disabled || gl!.isContextLost()) return;
    syncThemeUniforms();
    stop();
  }

  const themeObserver = new MutationObserver(onThemeChange);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  resize();
  if (disabled) {
    themeObserver.disconnect();
    cleanupResources();
    return;
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", pointer, { passive: true });
  window.addEventListener("touchmove", touch, { passive: true });
  document.addEventListener("visibilitychange", stop);

  return () => {
    themeObserver.disconnect();
    stop();
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", pointer);
    window.removeEventListener("touchmove", touch);
    document.removeEventListener("visibilitychange", stop);
    cleanupResources();
    canvas.width = 1;
    canvas.height = 1;
  };
}

export function FluidCanvas({ paused = false }: { paused?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (paused) {
      node.width = 1;
      node.height = 1;
      return;
    }
    const media = matchMedia("(prefers-reduced-motion:no-preference)");
    let dispose: ReturnType<typeof start>;
    function update() {
      dispose?.();
      dispose = media.matches ? start(node!) : undefined;
    }
    update();
    media.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
      dispose?.();
    };
  }, [paused]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full bg-transparent"
    />
  );
}
