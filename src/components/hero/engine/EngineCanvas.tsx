"use client";

import { useEffect, useRef } from "react";
import { engineState, prefersReducedMotion } from "@/lib/motion";

/* ------------------------------------------------------------------
   Elvexify "architecture engine"

   One particle system built from the real eX logo, blended on the GPU
   through four states:
     0  hero      the logo as a living particle sculpture beside the copy,
                  wrapped in a slow halo of loose particles
     1  mark      the same logo, centred and large
     2  blueprint an engineering grid floor running toward the viewer
     3  field     dispersed ambient points that stay behind the page

   It is one draw call, so it talks to WebGL directly: a 3D library here would
   cost phones more download than the rest of the page's own code.

   Page scroll timelines write engineState.phase / .fade; this component
   only reads it, eases toward it, and renders.
   ------------------------------------------------------------------ */

type RGB = [number, number, number];

/** "#rrggbb" to linear-light RGB, the space the shader blends in. */
function linear(hex: string): RGB {
  return [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as RGB;
}

const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i] - v) * t) as RGB;

const ELECTRIC_BRIGHT = linear("#4f7bff");
const VIOLET = linear("#7b5bff");
const CYAN = linear("#22d3ee");
const INK = linear("#b7c0e6");

const CAMERA_Z = 6;
/** tan(half the 45° vertical field of view) */
const TAN_HALF_FOV = Math.tan(Math.PI / 8);
const NEAR = 0.1;
const FAR = 60;
/** share of particles that orbit the hero logo instead of forming it */
const HALO = 0.16;

const VERTEX = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uPhase;
  uniform float uIntro;
  uniform float uFade;
  uniform float uAspect;
  uniform float uHeroDim;
  uniform vec3  uHeroOffset;
  uniform float uHeroScale;
  uniform float uMarkScale;
  uniform vec3  uMarkOffset;
  uniform float uGridY;
  uniform float uScroll;
  uniform vec2  uMouse;
  uniform float uMouseForce;
  uniform float uPixelRatio;
  uniform float uSize;

  attribute vec3 aMark;
  attribute vec3 aGrid;
  attribute vec3 aField;
  attribute vec3 cMark;
  attribute vec3 cSpark;
  attribute vec3 cGrid;
  attribute vec3 cField;
  attribute vec4 aRand;

  varying vec3 vColor;
  varying float vAlpha;

  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

  float segment(float k, float stagger) {
    float t = clamp((uPhase - k) * 1.6 - stagger * 0.6, 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  void main() {
    bool halo = aRand.w < ${HALO.toFixed(2)};

    // --- 0: hero sculpture ------------------------------------------------
    vec3 hero = aMark * uHeroScale;
    // give the flat mark real depth and a slow travelling ripple
    hero.z += (aRand.z - 0.5) * 0.22 * uHeroScale;
    hero.z += sin(aMark.x * 7.0 + aMark.y * 3.0 + uTime * 1.1) * 0.05 * uHeroScale;
    if (halo) {
      float a = aRand.x * 6.2831 + uTime * (0.05 + aRand.y * 0.09);
      float rad = uHeroScale * (0.68 + aRand.y * 0.42);
      hero = vec3(cos(a) * rad, (aRand.z - 0.5) * uHeroScale * 1.1, sin(a) * rad * 0.55);
    }
    hero.xz = rot(uMouse.x * 0.38 + sin(uTime * 0.27) * 0.12) * hero.xz;
    hero.yz = rot(-uMouse.y * 0.26 + cos(uTime * 0.21) * 0.05) * hero.yz;
    hero += uHeroOffset;

    // --- 1: centred mark ------------------------------------------------
    vec3 mark = aMark * uMarkScale + uMarkOffset;
    mark += 0.012 * vec3(sin(uTime * 1.3 + aRand.x * 30.0), cos(uTime * 1.1 + aRand.y * 30.0), 0.0);

    // --- 2: blueprint floor ----------------------------------------------
    vec3 grid = aGrid;
    grid.z = mod(grid.z + uTime * 0.9, 18.0) - 14.0;
    grid.y = uGridY;

    // --- 3: ambient field -------------------------------------------------
    vec3 field = aField;
    field.y = mod(field.y + uScroll * (0.0006 + aRand.w * 0.0012) + 7.0, 14.0) - 7.0;
    field.x += sin(uTime * 0.15 + aRand.x * 20.0) * 0.15;

    float t0 = segment(0.0, aRand.x);
    float t1 = segment(1.0, aRand.x);
    float t2 = segment(2.0, aRand.x);

    // a few particles are glints: brighter, cyan-white, twinkling
    float glint = step(0.955, aRand.z) * (0.5 + 0.5 * sin(uTime * 2.4 + aRand.x * 60.0));
    vec3 heroCol = halo ? cSpark : mix(cMark, cSpark, 0.15) * 1.3;
    heroCol = mix(heroCol, vec3(0.75, 0.95, 1.0), glint * 0.8);
    vec3 pos = mix(mix(mix(hero, mark, t0), grid, t1), field, t2);
    vec3 col = mix(mix(mix(heroCol, cMark, t0), cGrid, t1), cField, t2);

    float heroAlpha = (halo ? 0.75 : 1.0) * uHeroDim;
    float gridAlpha = smoothstep(-14.0, -6.0, grid.z) * smoothstep(4.0, 1.5, grid.z) * 1.4;
    float alpha = mix(mix(mix(heroAlpha, 1.0, t0), gridAlpha, t1), 0.35 + 0.6 * aRand.w, t2);

    // ignition: on load the particles condense out of a wide cloud into the mark
    float ti = clamp(uIntro * 1.5 - aRand.y * 0.5, 0.0, 1.0);
    ti = 1.0 - pow(1.0 - ti, 4.0);
    vec3 cloud = uHeroOffset + (aField - vec3(0.0, 0.0, -4.5)) * vec3(0.5, 0.6, 0.35);
    pos = mix(cloud, pos, ti);
    alpha *= mix(0.0, 1.0, smoothstep(0.0, 0.35, uIntro + aRand.y * 0.2));

    // camera on the z axis, looking at the origin
    vec3 mv = pos - vec3(0.0, 0.0, ${CAMERA_Z.toFixed(1)});
    vec4 clip = vec4(
      mv.x * ${(1 / TAN_HALF_FOV).toFixed(6)} / uAspect,
      mv.y * ${(1 / TAN_HALF_FOV).toFixed(6)},
      mv.z * ${((FAR + NEAR) / (NEAR - FAR)).toFixed(6)} + ${((2 * FAR * NEAR) / (NEAR - FAR)).toFixed(6)},
      -mv.z
    );

    // push away from the pointer in screen space
    vec2 d = clip.xy / clip.w - uMouse;
    d.x *= uAspect;
    float dist = length(d);
    float f = uMouseForce * smoothstep(0.36, 0.0, dist);
    vec2 dir = d / max(dist, 1e-4);
    dir.x /= uAspect;
    clip.xy += dir * f * 0.14 * clip.w;
    gl_Position = clip;

    float size = uSize * (0.55 + aRand.z * 1.3);
    size *= mix((halo ? 1.35 : 1.0) * (1.0 + glint * 1.4), 0.85, t0);
    size *= mix(1.0, 1.55, t1 * (1.0 - t2));
    size *= mix(1.0, 1.45, t2);
    gl_PointSize = clamp(size * uPixelRatio * (${CAMERA_Z.toFixed(1)} / -mv.z), 1.0, 48.0);

    vColor = col;
    vAlpha = alpha * uFade;
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uLight;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = pow(smoothstep(0.5, 0.04, d), 1.6);
    vec3 col = mix(vColor, vColor * 0.7, uLight);
    gl_FragColor = vec4(col, a * vAlpha);
  }
`;

/* ------------------------------ shapes ------------------------------ */

function rand(seed: number) {
  // small deterministic PRNG so the layout is identical on every load
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildShapes(count: number) {
  const r = rand(7);
  const mark = new Float32Array(count * 3);
  const grid = new Float32Array(count * 3);
  const field = new Float32Array(count * 3);
  const cMark = new Float32Array(count * 3);
  const cSpark = new Float32Array(count * 3);
  const cGrid = new Float32Array(count * 3);
  const cField = new Float32Array(count * 3);
  const rnd = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    // placeholder mark (a disc) until the logo image is sampled
    const a = r() * Math.PI * 2;
    const rad = Math.sqrt(r()) * 0.45;
    mark.set([Math.cos(a) * rad, Math.sin(a) * rad, 0], i * 3);
    cMark.set(mix(ELECTRIC_BRIGHT, VIOLET, r()), i * 3);

    const pick = r();
    cSpark.set(pick < 0.45 ? ELECTRIC_BRIGHT : pick < 0.8 ? VIOLET : CYAN, i * 3);

    // blueprint grid: points laid along x-lines and z-lines of a floor plane
    const spacing = 0.75;
    const lineIdx = Math.floor(r() * 23) - 11;
    const along = (r() - 0.5) * 18;
    if (i % 2 === 0) grid.set([lineIdx * spacing, 0, along], i * 3);
    else grid.set([along, 0, lineIdx * spacing], i * 3);
    cGrid.set(r() < 0.8 ? ELECTRIC_BRIGHT : CYAN, i * 3);

    // dispersed field
    field.set([(r() - 0.5) * 24, (r() - 0.5) * 14, -10 + r() * 11], i * 3);
    cField.set(r() < 0.7 ? INK : VIOLET, i * 3);

    rnd.set([r(), r(), r(), r()], i * 4);
  }

  return { aMark: mark, aGrid: grid, aField: field, cMark, cSpark, cGrid, cField, aRand: rnd };
}

/** Sample the logo's opaque pixels into unit-width positions + colours. */
function sampleLogo(img: HTMLImageElement, count: number) {
  const w = 300;
  const h = Math.round((img.naturalHeight / img.naturalWidth) * w);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  // weight edge pixels higher so the silhouette reads crisply in particles
  const opaque: number[] = [];
  const alphaAt = (x: number, y: number) =>
    x < 0 || y < 0 || x >= w || y >= h ? 0 : data[(y * w + x) * 4 + 3];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (alphaAt(x, y) <= 150) continue;
      opaque.push(x, y);
      const edge = alphaAt(x - 2, y) < 150 || alphaAt(x + 2, y) < 150 || alphaAt(x, y - 2) < 150 || alphaAt(x, y + 2) < 150;
      if (edge) opaque.push(x, y, x, y);
    }
  }
  if (!opaque.length) return null;

  const r = rand(11);
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const pixels = opaque.length / 2;
  for (let i = 0; i < count; i++) {
    const k = Math.floor(r() * pixels) * 2;
    const px = opaque[k] + r();
    const py = opaque[k + 1] + r();
    pos.set([px / w - 0.5, -(py / w - (h / w) * 0.5), (r() - 0.5) * 0.04], i * 3);
    const o = (opaque[k + 1] * w + opaque[k]) * 4;
    // lift the logo colours so they glow against the dark base
    col.set(
      [
        Math.min(1, (data[o] / 255) * 1.45),
        Math.min(1, (data[o + 1] / 255) * 1.45),
        Math.min(1, (data[o + 2] / 255) * 1.4),
      ],
      i * 3
    );
  }
  return { pos, col };
}

/* ------------------------------- WebGL ------------------------------- */

type Shapes = ReturnType<typeof buildShapes>;
type Uniforms = Record<string, number | number[]>;

/** Compile the program and upload the particles. Null when the context can't. */
function createPoints(gl: WebGLRenderingContext, shapes: Shapes) {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader); // freed together with the program
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const count = shapes.aRand.length / 4;
  const buffers = new Map<string, WebGLBuffer | null>();
  for (const [name, data] of Object.entries(shapes)) {
    const buffer = gl.createBuffer();
    buffers.set(name, buffer);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, name);
    if (at < 0) continue;
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, data.length / count, gl.FLOAT, false, 0, 0);
  }

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.clearColor(0, 0, 0, 0);
  const locations = new Map<string, WebGLUniformLocation | null>();

  return {
    update(name: keyof Shapes, data: Float32Array) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.get(name) ?? null);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    },
    draw(uniforms: Uniforms) {
      for (const name in uniforms) {
        if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
        const at = locations.get(name) ?? null;
        const v = uniforms[name];
        if (typeof v === "number") gl.uniform1f(at, v);
        else if (v.length === 2) gl.uniform2fv(at, v);
        else gl.uniform3fv(at, v);
      }
      // glow adds up on dark; on light the points sit on the page like ink
      if (uniforms.uLight) gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      else gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(program);
    },
  };
}

/* ---------------------------- component ---------------------------- */

export default function EngineCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = prefersReducedMotion();
    // phones and tablets: fewer particles, lower resolution, a calmer frame rate
    const light = window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches;
    const count = light ? 2000 : 8000;

    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: light ? "low-power" : "high-performance",
    });
    const shapes = buildShapes(count);
    let points = gl && createPoints(gl, shapes);
    if (!gl || !points) {
      document.documentElement.dataset.engine = "off";
      return; // no WebGL: the CSS fallback shows instead
    }
    host.appendChild(canvas);

    const uniforms = {
      uTime: 0,
      uPhase: engineState.phase,
      uIntro: 0,
      uFade: engineState.fade,
      uAspect: 1,
      uHeroDim: 1,
      uHeroOffset: [0, 0, 0],
      uHeroScale: 2.6,
      uMarkScale: 3.4,
      uMarkOffset: [0, 0.35, 0],
      uGridY: -1.7,
      uScroll: 0,
      uMouse: [0, 0],
      uMouseForce: 0,
      uPixelRatio: 1,
      uSize: 2.4,
      uLight: 0,
    };

    const render = () => points?.draw(uniforms);

    // ---- logo sampling (async); the intro waits for it ----
    let disposed = false;
    let introStart = -1;
    const logo = new Image();
    logo.decoding = "async";
    logo.src = "/logo/elvexify-icon-mark.webp";
    logo
      .decode()
      .then(() => {
        if (disposed) return;
        const sampled = sampleLogo(logo, count);
        if (sampled) {
          // kept in shapes too, so a restored context gets the logo back
          shapes.aMark = sampled.pos;
          shapes.cMark = sampled.col;
          points?.update("aMark", sampled.pos);
          points?.update("cMark", sampled.col);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (disposed) return;
        introStart = performance.now();
        if (reduced) {
          uniforms.uIntro = 1;
          render();
        }
      });

    // ---- theme ----
    const applyTheme = () => {
      uniforms.uLight = document.documentElement.classList.contains("light") ? 1 : 0;
      if (reduced) render();
    };
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // ---- layout ----
    const resize = () => {
      // the host is as tall as the screen with the address bar hidden, so the bar
      // sliding in and out on phones never reallocates (and blanks) the canvas
      const w = host.clientWidth;
      const h = host.clientHeight;
      const small = w < 1024;
      // additive point sprites are fill-rate bound: phones render near 1x
      const dpr = Math.min(window.devicePixelRatio || 1, light ? 1.25 : small ? 1.5 : 2);
      const bw = Math.floor(w * dpr);
      const bh = Math.floor(h * dpr);
      if (!bw || !bh || (canvas.width === bw && canvas.height === bh)) return;
      canvas.width = bw;
      canvas.height = bh;
      gl.viewport(0, 0, bw, bh);

      const visH = 2 * TAN_HALF_FOV * CAMERA_Z;
      const visW = (visH * w) / h;
      uniforms.uAspect = w / h;
      uniforms.uPixelRatio = dpr;

      if (small) {
        // above the headline, pushed back and dimmed so the copy stays legible
        uniforms.uHeroScale = Math.min(2.2, visW * 0.62);
        uniforms.uHeroOffset = [0, visH * 0.27, -0.6];
        uniforms.uHeroDim = 0.75;
        uniforms.uSize = light ? 2.4 : 2.1; // slightly larger points keep the sparser mark solid
        uniforms.uGridY = -1.5;
      } else {
        uniforms.uHeroScale = Math.min(3.6, visW * 0.34, visH * 0.68);
        uniforms.uHeroOffset = [visW * 0.24, 0.02, 0];
        uniforms.uHeroDim = 1;
        uniforms.uSize = 2.4;
        uniforms.uGridY = -1.7;
      }
      uniforms.uMarkScale = Math.min(3.6, visW * 0.74, visH * 0.62);
      uniforms.uMarkOffset = [0, small ? 0.45 : 0.3, 0];
      render();
    };

    // ---- pointer ----
    let mouseTarget = [0, 0];
    let forceTarget = 0;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseTarget = [(e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1];
      forceTarget = 1;
    };
    const onLeave = () => (forceTarget = 0);

    // ---- loop ----
    let raf = 0;
    let last = performance.now();
    let running = false;
    const loop = (now: number) => {
      // Phones: the slow idle drift runs at ~30fps; the intro and every scroll
      // transition between states still get the full frame rate.
      if (light && now - last < 30) {
        const settled = uniforms.uIntro >= 1 && Math.abs(engineState.phase - uniforms.uPhase) < 0.01;
        if (settled) {
          raf = requestAnimationFrame(loop);
          return;
        }
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = 1 - Math.exp(-dt * 6);

      uniforms.uTime += dt;
      if (introStart > 0) uniforms.uIntro = Math.min(1, (now - introStart) / 2400);
      uniforms.uPhase += (engineState.phase - uniforms.uPhase) * k;
      const ambient = uniforms.uLight ? 0.6 : 1;
      const fadeTarget = engineState.fade * (engineState.phase > 2.5 ? ambient : 1);
      uniforms.uFade += (fadeTarget - uniforms.uFade) * k;
      uniforms.uScroll = window.scrollY;
      uniforms.uMouse = uniforms.uMouse.map((v, i) => v + (mouseTarget[i] - v) * k * 0.8);
      uniforms.uMouseForce += (forceTarget - uniforms.uMouseForce) * k * 0.6;
      forceTarget *= 0.985; // pointer influence relaxes when the mouse rests

      render();
      raf = requestAnimationFrame(loop);
    };
    const play = () => {
      if (running || reduced || !points) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const onVisibility = () => (document.hidden ? pause() : play());

    // Phones and in-app browsers drop the GL context when the tab is in the
    // background or memory is short; rebuild it instead of leaving a blank page.
    const onLost = (e: Event) => {
      e.preventDefault();
      pause();
      points = null;
    };
    const onRestored = () => {
      points = createPoints(gl, shapes);
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (reduced) render();
      else if (!document.hidden) play();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    resize();
    applyTheme();
    window.addEventListener("resize", resize);
    if (!reduced) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
      play();
    } else {
      uniforms.uTime = 4;
      render();
    }
    document.documentElement.dataset.engine = "on";

    return () => {
      disposed = true;
      pause();
      delete document.documentElement.dataset.engine;
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      points?.dispose();
      canvas.remove();
    };
  }, []);

  return <div ref={hostRef} aria-hidden className="screen-fixed pointer-events-none -z-10" />;
}
