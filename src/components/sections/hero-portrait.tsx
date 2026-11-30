"use client";

import Image from "next/image";
import { useRef } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  FloatType,
  HalfFloatType,
  NearestFilter,
  OrthographicCamera,
  Points,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  type Texture,
  WebGLRenderer,
} from "three";
import { GPUComputationRenderer } from "three/examples/jsm/misc/GPUComputationRenderer.js";
import { site } from "@/content/site";
import { gsap, REDUCED, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * The hero portrait as 90,000 particles (three.js).
 *
 * - `public/hero/portrait-dots.png` holds one pixel per dot: luminance in
 *   the grey channel, the cut-out subject in alpha. Every opaque pixel
 *   becomes a particle (made by `scripts/portrait-dots.py`).
 * - The physics runs on the GPU: each particle's offset from home and its
 *   velocity live in a 300 x 300 float texture that a fragment shader steps
 *   every frame (GPUComputationRenderer). The pointer pushes particles
 *   away, a spring pulls them home, and pushed particles glow brand orange.
 * - On load the dots fly in from a scatter (a GSAP tween).
 * - Rendering stops once everything has settled and while the hero is off
 *   screen, so there is no idle loop.
 *
 * Still image: `portrait-still.webp` (the same dots, pre-rendered) is in the
 * markup from the start. It stays on with reduced motion, on slow phones
 * (Save-Data, low memory or few cores on a touch device), without WebGL 2
 * float targets, and if the first frames come in under ~30 fps.
 */

const COUNT = 90_000;
const SIDE = 300; // state texture is SIDE x SIDE = COUNT
const ASPECT = 459 / 396; // portrait-dots.png height / width
const SPRING = 0.045;
const DAMPING = 0.86;
const PUSH = 4.5;
const SETTLE_MS = 2600; // keep rendering this long after the last pointer move

const simShader = /* glsl */ `
  uniform sampler2D tHome;
  uniform vec2 uOrigin;
  uniform float uScale;
  uniform vec2 uMouse;
  uniform vec2 uMouseVel;
  uniform float uRadius;
  uniform float uSpring;
  uniform float uDamping;
  uniform float uPush;

  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec4 s = texture2D(tState, uv);
    vec2 home = uOrigin + texture2D(tHome, uv).xy * uScale;
    vec2 off = s.xy;
    vec2 vel = s.zw;

    vec2 d = home + off - uMouse;
    float dist = length(d);
    if (dist < uRadius && dist > 0.001) {
      float f = 1.0 - dist / uRadius;
      f *= f;
      vel += d / dist * f * uPush + uMouseVel * f * 0.12;
    }
    vel = (vel - off * uSpring) * uDamping;
    off += vel;
    gl_FragColor = vec4(off, vel);
  }
`;

const pointsVertex = /* glsl */ `
  uniform sampler2D tState;
  uniform vec2 uOrigin;
  uniform float uScale;
  uniform float uPoint;
  uniform float uAssemble;
  attribute vec2 ref;
  attribute vec2 scatter;
  attribute float bright;
  varying float vAlpha;
  varying float vHot;

  void main() {
    vec2 off = texture2D(tState, ref).xy;
    float a = uAssemble;
    vec2 p = uOrigin + position.xy * uScale + off + scatter * uScale * (1.0 - a);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
    gl_PointSize = uPoint * (0.55 + 0.4 * bright);
    vHot = smoothstep(0.0, uScale * 0.06, length(off));
    vAlpha = bright * a;
  }
`;

const pointsFragment = /* glsl */ `
  uniform vec3 uPaper;
  uniform vec3 uBrand;
  uniform float uRound;
  varying float vAlpha;
  varying float vHot;

  void main() {
    float edge = 1.0;
    if (uRound > 0.5) {
      float r = length(gl_PointCoord - 0.5);
      edge = 1.0 - smoothstep(0.38, 0.5, r);
    }
    float a = max(vAlpha, vHot * 0.9) * edge;
    gl_FragColor = vec4(mix(uPaper, uBrand, vHot) * a, a);
  }
`;

/** Slow phones keep the still image. */
function prefersStill() {
  if (window.matchMedia(REDUCED).matches) return true;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) return true;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const lowMemory = (nav.deviceMemory ?? 8) < 4;
  const fewCores = (nav.hardwareConcurrency ?? 8) < 4;
  return touch && (lowMemory || fewCores);
}

/** A CSS colour (oklch etc.) as linear-ish sRGB floats, via a 1px canvas. */
function cssColor(value: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return new Color(1, 1, 1);
  g.fillStyle = value;
  g.fillRect(0, 0, 1, 1);
  const [r, gr, b] = g.getImageData(0, 0, 1, 1).data;
  return new Color(r / 255, gr / 255, b / 255);
}

function loadDots(src: string) {
  return new Promise<Float32Array[]>((resolve, reject) => {
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d", { willReadFrequently: true });
      if (!g) return reject(new Error("2d context"));
      g.drawImage(img, 0, 0);
      const px = g.getImageData(0, 0, w, h).data;
      const all: number[] = [];
      for (let i = 0; i < w * h; i++) if (px[i * 4 + 3] > 127) all.push(i);
      // Exactly COUNT dots, dropped evenly across the image.
      const home = new Float32Array(COUNT * 2);
      const bright = new Float32Array(COUNT);
      const n = Math.min(COUNT, all.length);
      for (let k = 0; k < n; k++) {
        const i = all[Math.floor((k * all.length) / n)];
        const x = i % w;
        const y = (i - x) / w;
        home[k * 2] = (x + 0.5) / w; // portrait width = 1
        home[k * 2 + 1] = ((y + 0.5) / h) * ASPECT;
        bright[k] = px[i * 4] / 255;
      }
      resolve([home, bright]);
    };
    img.onerror = reject;
    img.src = src;
  });
}

export function HeroPortrait({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const box = wrap.current;
      const cv = canvas.current;
      const stillEl = still.current;
      if (!box || !cv || !stillEl || prefersStill()) return;

      let disposed = false;
      let teardown = () => {};

      loadDots("/hero/portrait-dots.png")
        .then(([home, bright]) => {
          if (disposed) return;
          teardown = start(box, cv, stillEl, home, bright);
        })
        .catch(() => {
          /* keep the still */
        });

      return () => {
        disposed = true;
        teardown();
      };
    },
    { scope: wrap }
  );

  return (
    <div
      aria-label={`Portrait of ${site.name}`}
      className={cn("relative", className)}
      data-portrait
      ref={wrap}
      role="img"
    >
      {/* Sized like the canvas content: contained, centred, bottom-aligned. */}
      <div className="absolute inset-0" ref={still}>
        <Image
          alt=""
          className="object-contain object-bottom"
          fill
          preload
          sizes="(min-width: 1024px) 50vw, 90vw"
          src="/hero/portrait-still.webp"
          unoptimized
        />
      </div>
      <canvas className="pointer-events-none absolute inset-0 size-full opacity-0" ref={canvas} />
    </div>
  );
}

function start(
  box: HTMLDivElement,
  cv: HTMLCanvasElement,
  stillEl: HTMLDivElement,
  homeData: Float32Array,
  brightData: Float32Array
) {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: "high-performance" });
  } catch {
    return () => {};
  }
  const gl = renderer.getContext();
  const floatTargets =
    renderer.capabilities.isWebGL2 &&
    (gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
  if (!floatTargets) {
    renderer.dispose();
    return () => {};
  }
  renderer.setClearColor(0x000000, 0);

  // --- Simulation: offset (xy) + velocity (zw) per particle, in CSS px.
  const gpu = new GPUComputationRenderer(SIDE, SIDE, renderer);
  gpu.setDataType(HalfFloatType);
  const initial = gpu.createTexture(); // all zero: every dot at home
  const state = gpu.addVariable("tState", simShader, initial);
  gpu.setVariableDependencies(state, [state]);

  const homeTex = new DataTexture(new Float32Array(COUNT * 4), SIDE, SIDE, RGBAFormat, FloatType);
  const homeArr = homeTex.image.data as Float32Array;
  for (let i = 0; i < COUNT; i++) {
    homeArr[i * 4] = homeData[i * 2];
    homeArr[i * 4 + 1] = homeData[i * 2 + 1];
  }
  homeTex.minFilter = homeTex.magFilter = NearestFilter;
  homeTex.needsUpdate = true;

  const su = state.material.uniforms;
  su.tHome = { value: homeTex };
  su.uOrigin = { value: [0, 0] };
  su.uScale = { value: 1 };
  su.uMouse = { value: [-1e5, -1e5] };
  su.uMouseVel = { value: [0, 0] };
  su.uRadius = { value: 80 };
  su.uSpring = { value: SPRING };
  su.uDamping = { value: DAMPING };
  su.uPush = { value: PUSH };

  const err = gpu.init();
  if (err) {
    renderer.dispose();
    return () => {};
  }

  // --- Points
  const positions = new Float32Array(COUNT * 3);
  const refs = new Float32Array(COUNT * 2);
  const scatter = new Float32Array(COUNT * 2);
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = homeData[i * 2];
    positions[i * 3 + 1] = homeData[i * 2 + 1];
    refs[i * 2] = ((i % SIDE) + 0.5) / SIDE;
    refs[i * 2 + 1] = (Math.floor(i / SIDE) + 0.5) / SIDE;
    const angle = Math.random() * Math.PI * 2;
    const reach = 0.15 + Math.random() ** 2 * 0.9;
    scatter[i * 2] = Math.cos(angle) * reach;
    scatter[i * 2 + 1] = Math.sin(angle) * reach;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("ref", new BufferAttribute(refs, 2));
  geometry.setAttribute("scatter", new BufferAttribute(scatter, 2));
  geometry.setAttribute("bright", new BufferAttribute(brightData, 1));

  const style = getComputedStyle(document.documentElement);
  const material = new ShaderMaterial({
    vertexShader: pointsVertex,
    fragmentShader: pointsFragment,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    premultipliedAlpha: true,
    uniforms: {
      tState: { value: null as Texture | null },
      uOrigin: su.uOrigin,
      uScale: su.uScale,
      uPoint: { value: 2 },
      uAssemble: { value: 0 },
      uRound: { value: 1 },
      uPaper: { value: cssColor(style.getPropertyValue("--paper")) },
      uBrand: { value: cssColor(style.getPropertyValue("--brand")) },
    },
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  const scene = new Scene();
  scene.add(points);
  const camera = new OrthographicCamera(0, 1, 0, 1, -1, 1); // CSS px, y down

  // --- Layout: contain the portrait in the box, centred and bottom-aligned
  // (matches the still's object-contain object-bottom).
  const layout = () => {
    const w = box.clientWidth;
    const h = box.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.right = w;
    camera.bottom = h;
    camera.updateProjectionMatrix();
    const scale = Math.min(w, h / ASPECT); // portrait width in px
    su.uScale.value = scale;
    su.uOrigin.value = [(w - scale) / 2, h - scale * ASPECT];
    su.uRadius.value = gsap.utils.clamp(50, 150, scale * 0.16);
    // Device px between dots. Dots stay smaller than the gap so they never
    // overlap at rest (overlaps alias into a moire grid).
    const spacing = (scale / Math.sqrt(COUNT / ASPECT)) * dpr;
    material.uniforms.uPoint.value = Math.max(1, spacing * (spacing > 2.5 ? 1 : 0.9));
    material.uniforms.uRound.value = spacing > 2.5 ? 1 : 0;
    wake();
  };

  // --- Loop
  const pointer = { x: -1e5, y: -1e5, vx: 0, vy: 0 };
  let running = false;
  let visible = true;
  let lastActive = performance.now();
  let acc = 0;
  let frames = 0;
  let slowFrames = 0;

  const tick = () => {
    // Fixed 60 Hz steps so the spring feels the same on 120 Hz screens.
    acc += Math.min(gsap.ticker.deltaRatio(60), 4);
    let steps = 0;
    while (acc >= 1 && steps < 3) {
      su.uMouse.value = [pointer.x, pointer.y];
      su.uMouseVel.value = [pointer.vx, pointer.vy];
      gpu.compute();
      pointer.vx *= 0.8;
      pointer.vy *= 0.8;
      acc -= 1;
      steps++;
    }
    if (acc >= 1) acc = 0;
    material.uniforms.tState.value = gpu.getCurrentRenderTarget(state).texture;
    renderer.render(scene, camera);

    // Frame-rate guard: if the first second runs under ~30 fps, use the still.
    if (frames < 60) {
      frames++;
      if (gsap.ticker.deltaRatio(60) > 2) slowFrames++;
      if (frames === 60 && slowFrames > 20) return fallBack();
    }
    if (assemble.isActive()) lastActive = performance.now();
    if (performance.now() - lastActive > SETTLE_MS) sleep();
  };

  function wake() {
    lastActive = performance.now();
    if (running || !visible) return;
    running = true;
    acc = 1;
    gsap.ticker.add(tick);
  }
  function sleep() {
    if (!running) return;
    running = false;
    gsap.ticker.remove(tick);
  }

  const onMove = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (pointer.x > -1e4) {
      pointer.vx = x - pointer.x;
      pointer.vy = y - pointer.y;
    }
    pointer.x = x;
    pointer.y = y;
    wake();
  };
  const onLeave = () => {
    pointer.x = pointer.y = -1e5;
    pointer.vx = pointer.vy = 0;
  };

  const hero = box.closest("section") ?? box;
  hero.addEventListener("pointermove", onMove);
  hero.addEventListener("pointerleave", onLeave);
  hero.addEventListener("pointerup", onLeave);
  hero.addEventListener("pointercancel", onLeave);

  const resize = new ResizeObserver(() => {
    layout();
  });
  resize.observe(box);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else sleep();
  });
  io.observe(box);

  layout();

  // Hand over from the still: it fades as the dots fly in.
  gsap.set(cv, { opacity: 1 });
  const assemble = gsap
    .timeline({ delay: 0.3 })
    .to(material.uniforms.uAssemble, { value: 1, duration: 2.2, ease: "expo.out" })
    .to(stillEl, { autoAlpha: 0, duration: 0.6, ease: "power2.out" }, 0);
  wake();

  let alive = true;
  function teardown() {
    if (!alive) return;
    alive = false;
    sleep();
    assemble.kill();
    resize.disconnect();
    io.disconnect();
    hero.removeEventListener("pointermove", onMove);
    hero.removeEventListener("pointerleave", onLeave);
    hero.removeEventListener("pointerup", onLeave);
    hero.removeEventListener("pointercancel", onLeave);
    geometry.dispose();
    material.dispose();
    homeTex.dispose();
    gpu.dispose();
    renderer.dispose();
  }

  function fallBack() {
    gsap.set(cv, { opacity: 0 });
    gsap.to(stillEl, { autoAlpha: 1, duration: 0.4, overwrite: true });
    teardown();
  }

  return teardown;
}
