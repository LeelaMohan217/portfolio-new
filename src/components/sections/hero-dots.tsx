"use client";

import { useRef } from "react";
import { gsap, REDUCED, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Dot-matrix "</>" glyph that fills the free space in the hero.
 *
 * - The glyph is rasterised into a grid of square dots sized to the space
 *   available, so it grows on tall screens and disappears when there is no
 *   room (below MIN_HEIGHT).
 * - On load the dots fly in from a scatter and assemble (GSAP tween).
 * - The pointer (or a finger) pushes dots away; they spring back home.
 * - The dots never settle: each drifts around its home in a slow wave that
 *   rolls through the glyph. Rendering pauses only while the hero is
 *   off-screen. Reduced motion: drawn once, static.
 */

const GLYPH = "</>";
const MIN_HEIGHT = 110;
const REPEL_RADIUS = 90;
const SPRING = 0.06;
const DAMPING = 0.82;
/** Ambient drift: how fast the wave rolls, and how tight it is across the glyph. */
const WAVE_SPEED = 1.4;
const WAVE_SCALE = 0.012;

interface Dot {
  x: number;
  y: number;
  hx: number;
  hy: number;
  sx: number;
  sy: number;
  vx: number;
  vy: number;
}

export function HeroDots({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const box = wrap.current;
      const cv = canvas.current;
      const ctx = cv?.getContext("2d");
      if (!box || !cv || !ctx) return;

      const reduced = window.matchMedia(REDUCED).matches;
      const hero = box.closest("section") ?? box;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pointer = { x: -1e4, y: -1e4 };
      const intro = { p: reduced ? 1 : 0 };
      let dots: Dot[] = [];
      let size = 2;
      let drift = 2; // px each dot wanders from home; set per layout
      let color = "#ff5a1f";
      let running = false;
      let visible = true;
      let introStarted = false;

      const readColor = () => {
        const probe = getComputedStyle(box).color;
        ctx.fillStyle = "#000";
        ctx.fillStyle = probe;
        // Older canvases can't parse lab()/oklch(); keep the fallback then.
        if (ctx.fillStyle !== "#000000" || probe === "rgb(0, 0, 0)") color = probe;
      };

      const draw = () => {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.fillStyle = color;
        const s = size;
        for (const d of dots) ctx.fillRect(d.x - s / 2, d.y - s / 2, s, s);
      };

      const step = () => {
        if (intro.p < 1) {
          const t = intro.p;
          for (const d of dots) {
            d.x = d.sx + (d.hx - d.sx) * t;
            d.y = d.sy + (d.hy - d.sy) * t;
          }
        } else {
          const r2 = REPEL_RADIUS * REPEL_RADIUS;
          const time = gsap.ticker.time;
          for (const d of dots) {
            // Endless drift: each dot circles its home, phased by position so
            // a slow wave rolls through the glyph.
            const phase = (d.hx + d.hy) * WAVE_SCALE;
            const tx = d.hx + Math.sin(time * WAVE_SPEED + phase) * drift;
            const ty = d.hy + Math.cos(time * WAVE_SPEED * 0.8 + phase * 1.3) * drift;
            const dx = d.x - pointer.x;
            const dy = d.y - pointer.y;
            const dist2 = dx * dx + dy * dy;
            if (dist2 < r2 && dist2 > 0.01) {
              const dist = Math.sqrt(dist2);
              const force = (1 - dist / REPEL_RADIUS) * 6;
              d.vx += (dx / dist) * force;
              d.vy += (dy / dist) * force;
            }
            d.vx = (d.vx + (tx - d.x) * SPRING) * DAMPING;
            d.vy = (d.vy + (ty - d.y) * SPRING) * DAMPING;
            d.x += d.vx;
            d.y += d.vy;
          }
        }
        draw();
        // Never settles: the loop runs while the hero is on screen and stops
        // only when it scrolls out of view (IntersectionObserver below).
      };

      const start = () => {
        if (running || reduced || !visible || !dots.length) return;
        running = true;
        gsap.ticker.add(step);
      };
      const stop = () => {
        if (!running) return;
        running = false;
        gsap.ticker.remove(step);
      };

      // Rasterise the glyph into home positions for the current box size.
      const layout = () => {
        const w = box.clientWidth;
        const h = box.clientHeight;
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
        cv.style.width = `${w}px`;
        cv.style.height = `${h}px`;
        readColor();

        if (h < MIN_HEIGHT || w < 120) {
          dots = [];
          draw();
          return;
        }

        const off = document.createElement("canvas");
        off.width = w;
        off.height = h;
        const o = off.getContext("2d", { willReadFrequently: true });
        if (!o) return;
        const family = getComputedStyle(document.body).fontFamily;
        // ~80% of the box, leaving breathing room above and below.
        let fontSize = h * 0.8;
        o.font = `800 ${fontSize}px ${family}`;
        const width = o.measureText(GLYPH).width;
        if (width > w * 0.9) fontSize *= (w * 0.9) / width;
        o.font = `800 ${fontSize}px ${family}`;
        o.textAlign = "center";
        o.textBaseline = "middle";
        o.fillStyle = "#fff";
        o.fillText(GLYPH, w / 2, h / 2 + fontSize * 0.04);

        // Dense matrix: ~55 dots across the glyph height.
        const gap = Math.max(4, Math.round(fontSize / 55));
        size = Math.max(2, gap * 0.6);
        drift = gap * 0.5;
        const pixels = o.getImageData(0, 0, w, h).data;
        const old = dots;
        const next: Dot[] = [];
        for (let y = gap / 2; y < h; y += gap) {
          for (let x = gap / 2; x < w; x += gap) {
            const i = (Math.floor(y) * w + Math.floor(x)) * 4 + 3;
            if (pixels[i] < 128) continue;
            const prev = old[next.length];
            const sx = prev ? prev.x : w / 2 + (Math.random() - 0.5) * w * 1.4;
            const sy = prev ? prev.y : h / 2 + (Math.random() - 0.5) * h * 1.6;
            next.push({ x: sx, y: sy, hx: x, hy: y, sx, sy, vx: 0, vy: 0 });
          }
        }
        dots = next;

        if (reduced) {
          for (const d of dots) {
            d.x = d.hx;
            d.y = d.hy;
          }
          draw();
          return;
        }
        if (!introStarted) {
          introStarted = true;
          gsap.to(intro, { p: 1, duration: 1.8, delay: 0.6, ease: "expo.out" });
        }
        start();
      };

      const onMove = (e: PointerEvent) => {
        const r = box.getBoundingClientRect();
        pointer.x = e.clientX - r.left;
        pointer.y = e.clientY - r.top;
        start();
      };
      const onLeave = () => {
        pointer.x = pointer.y = -1e4;
        start();
      };

      // Lay out once fonts are ready (the glyph uses Geist), and on resize.
      let raf = 0;
      const relayout = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(layout);
      };
      document.fonts.ready.then(relayout);
      const resize = new ResizeObserver(relayout);
      resize.observe(box);
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      });
      io.observe(box);

      // Theme switches change the dot colour.
      const themeWatch = new MutationObserver(() => {
        readColor();
        draw();
      });
      themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

      if (!reduced) {
        hero.addEventListener("pointermove", onMove);
        hero.addEventListener("pointerleave", onLeave);
        hero.addEventListener("pointerup", onLeave);
      }

      return () => {
        stop();
        cancelAnimationFrame(raf);
        resize.disconnect();
        io.disconnect();
        themeWatch.disconnect();
        hero.removeEventListener("pointermove", onMove);
        hero.removeEventListener("pointerleave", onLeave);
        hero.removeEventListener("pointerup", onLeave);
      };
    },
    { scope: wrap }
  );

  return (
    <div aria-hidden="true" className={cn("relative text-brand", className)} ref={wrap}>
      <canvas className="pointer-events-none absolute inset-0" ref={canvas} />
    </div>
  );
}
