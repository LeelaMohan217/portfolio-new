"use client";

import { useEffect } from "react";
import {
  AmbientLight,
  CanvasTexture,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { gsap, REDUCED } from "@/lib/gsap";

/**
 * A 3D cube that stays on screen and travels between waypoints as you
 * scroll (after GSAP's "Three.js Scroll Waypoints" demo).
 *
 * Each section holds an invisible `<Waypoint />` in an empty spot. Every
 * frame the cube's target is a blend of the two waypoints nearest the middle
 * of the screen, weighted by distance, so it glides from one to the next and
 * takes on each waypoint's size. The target is clamped to the viewport, so
 * the cube never leaves the screen. Rotation follows scroll.
 *
 * Rendering runs on GSAP's ticker and pauses whenever the cube is at rest.
 * Tablet and desktop only (on phones it would cover text). Reduced motion:
 * it follows without easing and without spinning.
 */

const CANVAS = 280; // css px; the cube is scaled down to each waypoint's size
const EDGE = 16; // keep this far inside the viewport

function makeTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d");
  if (!g) return null;
  const grd = g.createLinearGradient(0, 0, 512, 512);
  grd.addColorStop(0, "#ff7a3d");
  grd.addColorStop(1, "#d9420b");
  g.fillStyle = grd;
  g.fillRect(0, 0, 512, 512);
  // Fine grain, like the demo.
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(0,0,0,${gsap.utils.random(0.03, 0.12)})`;
    g.fillRect(gsap.utils.random(0, 512), gsap.utils.random(0, 512), 3, 3);
  }
  // A code glyph on every face.
  const family = getComputedStyle(document.body).fontFamily;
  g.fillStyle = "#0b0b0b";
  g.font = `800 200px ${family}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("</>", 256, 270);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * The section whose visible band fully contains [top, bottom], or null when
 * the box straddles an edge. Sections overlap (each slides over the previous
 * one), so a section's visible band ends where the next one begins.
 */
function sectionAround(sections: HTMLElement[], top: number, bottom: number) {
  const rects = sections.map((s) => s.getBoundingClientRect());
  for (let i = 0; i < sections.length; i++) {
    const end = Math.min(rects[i].bottom, rects[i + 1]?.top ?? Number.POSITIVE_INFINITY);
    if (top >= rects[i].top && bottom <= end) return sections[i];
  }
  return null;
}

export function ScrollCube() {
  useEffect(() => {
    /*
     * Layering: the cube sits *behind* content. Every section is its own
     * stacking context with a black background, so a page-level layer can
     * only be above a whole section or hidden under it. Instead, the canvas
     * lives inside whichever section is under the cube, at z-index -1: above
     * that section's background, below its text, cards and panels. It's
     * created here (not rendered by React) because it gets moved around.
     */
    const el = document.createElement("canvas");
    el.setAttribute("aria-hidden", "true");
    el.className = "pointer-events-none fixed top-0 left-0 -z-10 hidden opacity-0 md:block";
    el.width = el.height = CANVAS;
    Object.assign(el.style, { width: `${CANVAS}px`, height: `${CANVAS}px`, transformOrigin: "50% 50%" });
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section"));
    if (!sections.length) return;
    sections[0].prepend(el);
    let host: HTMLElement = sections[0];

    const desktop = window.matchMedia("(min-width: 768px)");
    const reduced = window.matchMedia(REDUCED).matches;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas: el, antialias: true, alpha: true });
    } catch {
      el.remove();
      return; // No WebGL: simply no cube.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(CANVAS, CANVAS, false);
    renderer.outputColorSpace = SRGBColorSpace;

    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 4.2);

    const texture = makeTexture();
    const geometry = new RoundedBoxGeometry(1.25, 1.25, 1.25, 6, 0.14);
    const material = new MeshStandardMaterial({ map: texture, roughness: 0.45, metalness: 0.1 });
    const cube = new Mesh(geometry, material);
    cube.rotation.set(0.5, -0.6, 0);
    scene.add(cube);
    scene.add(new AmbientLight(0xffffff, 1.6));
    const key = new DirectionalLight(0xffffff, 2.2);
    key.position.set(2, 3, 4);
    scene.add(key);

    const state = { x: 0, y: 0, s: 0.5, rx: 0.5, ry: -0.6, ready: false };
    let dirty = true;

    const target = () => {
      const markers = Array.from(document.querySelectorAll<HTMLElement>("[data-waypoint]"))
        .map((m) => m.getBoundingClientRect())
        .filter((r) => r.width > 0);
      if (!markers.length) return null;
      const focus = window.innerHeight * 0.5;
      const ranked = markers
        .map((r) => ({ r, d: Math.abs(r.top + r.height / 2 - focus) }))
        .sort((a, b) => a.d - b.d);
      const a = ranked[0];
      const b = ranked[1] ?? ranked[0];
      // Sit exactly on the nearest waypoint; only start blending towards the
      // next one when it's almost as close (within half a screen), reaching
      // 50/50 when both are equally far from the middle of the screen.
      const diff = b.d - a.d;
      const t = gsap.utils.clamp(0, 1, 1 - diff / (window.innerHeight * 0.5));
      const wb = 0.5 * t * t * (3 - 2 * t);
      const wa = 1 - wb;
      const size = a.r.width * wa + b.r.width * wb;
      let cx = (a.r.left + a.r.width / 2) * wa + (b.r.left + b.r.width / 2) * wb;
      let cy = (a.r.top + a.r.height / 2) * wa + (b.r.top + b.r.height / 2) * wb;
      // Never leave the screen.
      const half = size / 2;
      cx = gsap.utils.clamp(EDGE + half, window.innerWidth - EDGE - half, cx);
      cy = gsap.utils.clamp(EDGE + half + 72, window.innerHeight - EDGE - half, cy);
      return { x: cx - CANVAS / 2, y: cy - CANVAS / 2, s: size / CANVAS };
    };

    const tick = () => {
      if (!desktop.matches) {
        el.style.opacity = "0";
        return;
      }
      const t = target();
      if (!t) {
        el.style.opacity = "0";
        return;
      }
      // Time-based easing: the same feel at 30, 60 or 120 fps (and when frames
      // drop), via GSAP's frame-delta ratio (1 at 60 fps).
      const frames = gsap.ticker.deltaRatio(60);
      const follow = (k: number) => 1 - (1 - k) ** frames;
      const ease = reduced || !state.ready ? 1 : follow(0.1);
      const turn = reduced ? 1 : follow(0.08);
      const spin = reduced ? 0 : window.scrollY * 0.0025;
      const next = {
        x: state.x + (t.x - state.x) * ease,
        y: state.y + (t.y - state.y) * ease,
        s: state.s + (t.s - state.s) * ease,
        rx: state.rx + (0.5 + spin * 0.6 - state.rx) * turn,
        ry: state.ry + (-0.6 + spin - state.ry) * turn,
      };
      const moved =
        Math.abs(next.x - state.x) + Math.abs(next.y - state.y) + Math.abs(next.s - state.s) * 100 > 0.05 ||
        Math.abs(next.rx - state.rx) + Math.abs(next.ry - state.ry) > 0.0005;
      Object.assign(state, next);
      if (!state.ready) {
        state.ready = true;
        el.style.opacity = "1";
      }
      if (!moved && !dirty) return; // At rest: skip the GPU work.
      dirty = false;
      // Inside one section: live in it, behind its content. Straddling an
      // edge between two sections: rise to page level (under the header) so
      // neither the lower section's sheet mask nor its background cuts the
      // cube in half. (Moving a canvas keeps its WebGL context.)
      const half = (CANVAS * state.s) / 2;
      const cy = state.y + CANVAS / 2;
      const home = sectionAround(sections, cy - half, cy + half) ?? document.body;
      if (home !== host) {
        home.prepend(el);
        el.style.zIndex = home === document.body ? "45" : "";
        host = home;
      }
      el.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) scale(${state.s})`;
      cube.rotation.set(state.rx, state.ry, 0);
      renderer.render(scene, camera);
    };

    gsap.ticker.add(tick);
    // Gentle entrance after the hero intro.
    if (!reduced) gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1, delay: 1.2 });

    const onResize = () => {
      dirty = true;
    };
    window.addEventListener("resize", onResize);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", onResize);
      gsap.killTweensOf(el);
      geometry.dispose();
      material.dispose();
      texture?.dispose();
      renderer.dispose();
      el.remove();
    };
  }, []);

  return null;
}

/** An invisible spot the cube travels to; give it a size and position. */
export function Waypoint({ className }: { className?: string }) {
  return <span aria-hidden="true" className={`pointer-events-none absolute hidden md:block ${className ?? ""}`} data-waypoint />;
}
