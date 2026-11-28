"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, REDUCED, useGSAP } from "@/lib/gsap";

/**
 * Liquid page transition (after GSAP's "Dynamic Morphing" demo): when a link
 * goes to a different page, wavy SVG layers rise to cover the screen (orange,
 * deep orange, then black), the next page loads underneath, and the layers
 * sweep off upward in reverse order.
 *
 * Each layer is a path through NUM_POINTS wave points; every point tweens on
 * its own random delay, which is what makes the edge ripple.
 *
 * Same-page "#section" links are left to Lenis (see SmoothScroll). With
 * prefers-reduced-motion, navigation is instant.
 */

const NUM_POINTS = 10;
const LAYERS = ["var(--brand)", "var(--brand-deep)", "var(--ink)"];

type Mode = "cover" | "reveal";

export function PageTransition() {
  const svg = useRef<SVGSVGElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const routerRef = useRef(router);
  const pendingHref = useRef<string | null>(null);
  const revealRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  useGSAP(
    (_context, contextSafe) => {
      const el = svg.current;
      if (!el || !contextSafe) return;
      const paths = Array.from(el.querySelectorAll("path"));
      const points = LAYERS.map(() => new Array<number>(NUM_POINTS).fill(100));
      let mode: Mode = "cover";
      let busy = false;

      // Rebuild every layer's wave path from its current points.
      const render = () => {
        paths.forEach((path, i) => {
          const pts = points[i];
          let d = mode === "cover" ? `M 0 100 V ${pts[0]} C` : `M 0 0 V ${pts[0]} C`;
          for (let j = 0; j < NUM_POINTS - 1; j++) {
            const p = ((j + 1) / (NUM_POINTS - 1)) * 100;
            const cp = p - 100 / (NUM_POINTS - 1) / 2;
            d += ` ${cp} ${pts[j]} ${cp} ${pts[j + 1]} ${p} ${pts[j + 1]}`;
          }
          d += mode === "cover" ? " V 100 H 0 Z" : " V 0 H 0 Z";
          path.setAttribute("d", d);
        });
      };

      // Cover: each layer's wave rises from the bottom (100 → 0), front layer
      // last. Reveal: the covering area shrinks upward, top layer first.
      const run = contextSafe((next: Mode) => {
        mode = next;
        const delays = Array.from({ length: NUM_POINTS }, () => Math.random() * 0.25);
        return new Promise<void>((resolve) => {
          const tl = gsap.timeline({
            onUpdate: render,
            onComplete: () => resolve(),
            defaults: { ease: "power2.inOut", duration: 0.7 },
          });
          points.forEach((pts, i) => {
            pts.fill(100);
            const layerDelay = 0.13 * (next === "cover" ? i : LAYERS.length - 1 - i);
            pts.forEach((_, j) => {
              tl.to(pts, { [j]: 0 }, delays[j] + layerDelay);
            });
          });
          render();
        });
      });

      const hide = () => {
        paths.forEach((p) => p.setAttribute("d", ""));
        el.style.pointerEvents = "none";
        busy = false;
      };

      revealRef.current = () => {
        run("reveal").then(hide);
      };

      // Capture phase: runs before Next <Link>, which then skips navigation
      // because the default was prevented.
      const onClick = (e: MouseEvent) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const link = (e.target as Element | null)?.closest?.("a[href]");
        if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || link.hasAttribute("download")) return;
        const url = new URL(link.href, window.location.href);
        if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
        if (window.matchMedia(REDUCED).matches || busy) return;

        e.preventDefault();
        busy = true;
        el.style.pointerEvents = "auto";
        const href = url.pathname + url.search + url.hash;
        run("cover").then(() => {
          pendingHref.current = href;
          routerRef.current.push(href);
          // Safety net: never leave the screen covered.
          window.setTimeout(() => {
            if (pendingHref.current === href) {
              pendingHref.current = null;
              revealRef.current?.();
            }
          }, 2500);
        });
      };

      document.addEventListener("click", onClick, true);
      return () => document.removeEventListener("click", onClick, true);
    },
    { scope: svg }
  );

  // The new page has rendered: sweep the overlay away.
  useEffect(() => {
    if (!pendingHref.current) return;
    pendingHref.current = null;
    const id = window.setTimeout(() => revealRef.current?.(), 120);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[80] h-full w-full"
      preserveAspectRatio="none"
      ref={svg}
      viewBox="0 0 100 100"
    >
      {LAYERS.map((fill) => (
        <path d="" fill={fill} key={fill} />
      ))}
    </svg>
  );
}
