"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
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

   Page scroll timelines write engineState.phase / .fade; this component
   only reads it, eases toward it, and renders.
   ------------------------------------------------------------------ */

const ELECTRIC_BRIGHT = new THREE.Color("#4f7bff");
const VIOLET = new THREE.Color("#7b5bff");
const CYAN = new THREE.Color("#22d3ee");
const INK = new THREE.Color("#b7c0e6");

const CAMERA_Z = 6;
const FOV = 45;
/** share of particles that orbit the hero logo instead of forming it */
const HALO = 0.16;

const VERTEX = /* glsl */ `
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

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vec4 clip = projectionMatrix * mv;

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
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    // placeholder mark (a disc) until the logo image is sampled
    const a = r() * Math.PI * 2;
    const rad = Math.sqrt(r()) * 0.45;
    mark.set([Math.cos(a) * rad, Math.sin(a) * rad, 0], i * 3);
    tmp.copy(ELECTRIC_BRIGHT).lerp(VIOLET, r());
    cMark.set([tmp.r, tmp.g, tmp.b], i * 3);

    const pick = r();
    tmp.copy(pick < 0.45 ? ELECTRIC_BRIGHT : pick < 0.8 ? VIOLET : CYAN);
    cSpark.set([tmp.r, tmp.g, tmp.b], i * 3);

    // blueprint grid: points laid along x-lines and z-lines of a floor plane
    const spacing = 0.75;
    const lineIdx = Math.floor(r() * 23) - 11;
    const along = (r() - 0.5) * 18;
    if (i % 2 === 0) grid.set([lineIdx * spacing, 0, along], i * 3);
    else grid.set([along, 0, lineIdx * spacing], i * 3);
    tmp.copy(r() < 0.8 ? ELECTRIC_BRIGHT : CYAN);
    cGrid.set([tmp.r, tmp.g, tmp.b], i * 3);

    // dispersed field
    field.set([(r() - 0.5) * 24, (r() - 0.5) * 14, -10 + r() * 11], i * 3);
    tmp.copy(r() < 0.7 ? INK : VIOLET);
    cField.set([tmp.r, tmp.g, tmp.b], i * 3);

    rnd.set([r(), r(), r(), r()], i * 4);
  }

  return { mark, grid, field, cMark, cSpark, cGrid, cField, rnd };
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

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: light ? "low-power" : "high-performance",
      });
    } catch {
      delete document.documentElement.dataset.engine;
      return; // no WebGL: the CSS fallback shows instead
    }
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
    camera.position.set(0, 0, CAMERA_Z);

    const shapes = buildShapes(count);
    const geometry = new THREE.BufferGeometry();
    const markAttr = new THREE.BufferAttribute(shapes.mark, 3);
    const markColAttr = new THREE.BufferAttribute(shapes.cMark, 3);
    geometry.setAttribute("position", markAttr);
    geometry.setAttribute("aMark", markAttr);
    geometry.setAttribute("cMark", markColAttr);
    geometry.setAttribute("cSpark", new THREE.BufferAttribute(shapes.cSpark, 3));
    geometry.setAttribute("aGrid", new THREE.BufferAttribute(shapes.grid, 3));
    geometry.setAttribute("aField", new THREE.BufferAttribute(shapes.field, 3));
    geometry.setAttribute("cGrid", new THREE.BufferAttribute(shapes.cGrid, 3));
    geometry.setAttribute("cField", new THREE.BufferAttribute(shapes.cField, 3));
    geometry.setAttribute("aRand", new THREE.BufferAttribute(shapes.rnd, 4));

    const uniforms = {
      uTime: { value: 0 },
      uPhase: { value: engineState.phase },
      uIntro: { value: 0 },
      uFade: { value: engineState.fade },
      uAspect: { value: 1 },
      uHeroDim: { value: 1 },
      uHeroOffset: { value: new THREE.Vector3() },
      uHeroScale: { value: 2.6 },
      uMarkScale: { value: 3.4 },
      uMarkOffset: { value: new THREE.Vector3(0, 0.35, 0) },
      uGridY: { value: -1.7 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uMouseForce: { value: 0 },
      uPixelRatio: { value: 1 },
      uSize: { value: 2.4 },
      uLight: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);

    const render = () => renderer.render(scene, camera);

    // ---- logo sampling (async); the intro waits for it ----
    let disposed = false;
    let introStart = -1;
    const logo = new Image();
    logo.decoding = "async";
    logo.src = "/logo/elvexify-icon.webp";
    logo
      .decode()
      .then(() => {
        if (disposed) return;
        const sampled = sampleLogo(logo, count);
        if (sampled) {
          markAttr.array.set(sampled.pos);
          markAttr.needsUpdate = true;
          markColAttr.array.set(sampled.col);
          markColAttr.needsUpdate = true;
        }
      })
      .catch(() => {})
      .finally(() => {
        if (disposed) return;
        introStart = performance.now();
        if (reduced) {
          uniforms.uIntro.value = 1;
          render();
        }
      });

    // ---- theme ----
    const applyTheme = () => {
      const light = document.documentElement.classList.contains("light");
      uniforms.uLight.value = light ? 1 : 0;
      const blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      if (material.blending !== blending) {
        material.blending = blending;
        material.needsUpdate = true;
      }
      if (reduced) render();
    };
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // ---- layout ----
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const small = w < 1024;
      // additive point sprites are fill-rate bound: phones render near 1x
      const dpr = Math.min(window.devicePixelRatio || 1, light ? 1.25 : small ? 1.5 : 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const visH = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAMERA_Z;
      const visW = visH * camera.aspect;
      uniforms.uAspect.value = camera.aspect;
      uniforms.uPixelRatio.value = dpr;

      if (small) {
        // above the headline, pushed back and dimmed so the copy stays legible
        uniforms.uHeroScale.value = Math.min(2.2, visW * 0.62);
        uniforms.uHeroOffset.value.set(0, visH * 0.27, -0.6);
        uniforms.uHeroDim.value = 0.75;
        uniforms.uSize.value = light ? 2.4 : 2.1; // slightly larger points keep the sparser mark solid
        uniforms.uGridY.value = -1.5;
      } else {
        uniforms.uHeroScale.value = Math.min(3.6, visW * 0.34, visH * 0.68);
        uniforms.uHeroOffset.value.set(visW * 0.24, 0.02, 0);
        uniforms.uHeroDim.value = 1;
        uniforms.uSize.value = 2.4;
        uniforms.uGridY.value = -1.7;
      }
      uniforms.uMarkScale.value = Math.min(3.6, visW * 0.74, visH * 0.62);
      uniforms.uMarkOffset.value.set(0, small ? 0.45 : 0.3, 0);
      if (reduced) render();
    };

    // ---- pointer ----
    const mouseTarget = new THREE.Vector2(0, 0);
    let forceTarget = 0;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseTarget.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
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
        const settled = uniforms.uIntro.value >= 1 && Math.abs(engineState.phase - uniforms.uPhase.value) < 0.01;
        if (settled) {
          raf = requestAnimationFrame(loop);
          return;
        }
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = 1 - Math.exp(-dt * 6);

      uniforms.uTime.value += dt;
      if (introStart > 0) uniforms.uIntro.value = Math.min(1, (now - introStart) / 2400);
      uniforms.uPhase.value += (engineState.phase - uniforms.uPhase.value) * k;
      const ambient = uniforms.uLight.value ? 0.6 : 1;
      const fadeTarget = engineState.fade * (engineState.phase > 2.5 ? ambient : 1);
      uniforms.uFade.value += (fadeTarget - uniforms.uFade.value) * k;
      uniforms.uScroll.value = window.scrollY;
      uniforms.uMouse.value.lerp(mouseTarget, k * 0.8);
      uniforms.uMouseForce.value += (forceTarget - uniforms.uMouseForce.value) * k * 0.6;
      forceTarget *= 0.985; // pointer influence relaxes when the mouse rests

      render();
      raf = requestAnimationFrame(loop);
    };
    const play = () => {
      if (running || reduced) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const onVisibility = () => (document.hidden ? pause() : play());

    resize();
    applyTheme();
    window.addEventListener("resize", resize);
    if (!reduced) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
      play();
    } else {
      uniforms.uTime.value = 4;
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
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} aria-hidden className="pointer-events-none fixed inset-0 -z-10" />;
}
