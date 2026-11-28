"use client";

import type { RefObject } from "react";
import { gsap, MOTION_OK, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

/**
 * Shared scroll choreography for a section. Opt in with data attributes:
 *
 *   data-sheet        on the <section>: it widens from an inset, rounded card
 *                     to full width as it slides up over the previous one.
 *   data-split        headings: characters rise out of a mask, staggered.
 *   data-draw         SVG paths (see <Scribble>): drawn on with DrawSVG.
 *   data-reveal       fades up in small staggered batches.
 *   data-reveal-x     slides in from the left (list rows), staggered.
 *   data-reveal-x="right"  ...from the right.
 *
 * Everything runs inside `gsap.matchMedia`, so reduced-motion users get the
 * static layout, and `useGSAP` reverts every tween, split and ScrollTrigger
 * when the section unmounts.
 */
export function useSectionReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        // 1. Sheet: the section's sides start inset and open up with scroll.
        //    clip-path (not scale) so layout and nested triggers aren't affected.
        if (root.hasAttribute("data-sheet")) {
          const radius = getComputedStyle(root).borderTopLeftRadius || "0px";
          gsap.fromTo(
            root,
            { clipPath: `inset(0% 6% 0% 6% round ${radius} ${radius} 0 0)` },
            {
              clipPath: `inset(0% 0% 0% 0% round ${radius} ${radius} 0 0)`,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "top 25%",
                scrub: 0.6,
              },
            }
          );
        }

        // 2. Headings: characters rise from behind a mask.
        for (const heading of root.querySelectorAll<HTMLElement>("[data-split]")) {
          SplitText.create(heading, {
            type: "words,chars",
            mask: "chars",
            charsClass: "split-char",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.chars, {
                yPercent: 120,
                rotate: 8,
                duration: 1.1,
                stagger: 0.025,
                ease: "expo.out",
                scrollTrigger: { trigger: heading, start: "top 85%", once: true },
              }),
          });
        }

        // 2b. Hand-drawn swooshes (<Scribble>): drawn on with DrawSVG once the
        //     heading's letters have mostly landed.
        for (const path of root.querySelectorAll<SVGPathElement>("[data-draw]")) {
          gsap.fromTo(
            path,
            { drawSVG: "0%" },
            {
              drawSVG: "100%",
              duration: 1.1,
              delay: 0.55,
              ease: "power2.inOut",
              scrollTrigger: {
                trigger: path.closest("h1, h2, h3") ?? path,
                start: "top 85%",
                once: true,
              },
            }
          );
        }

        // 3. Generic fade-up blocks.
        const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
        if (items.length) {
          gsap.set(items, { autoAlpha: 0, y: 60 });
          ScrollTrigger.batch(items, {
            start: "top 88%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                autoAlpha: 1,
                y: 0,
                duration: 1.2,
                stagger: 0.1,
                ease: "expo.out",
                overwrite: true,
              }),
          });
        }

        // 4. Rows that slide in sideways.
        const rows = gsap.utils.toArray<HTMLElement>("[data-reveal-x]", root);
        if (rows.length) {
          for (const row of rows) {
            const fromRight = row.dataset.revealX === "right";
            gsap.set(row, { autoAlpha: 0, x: fromRight ? 120 : -120 });
          }
          ScrollTrigger.batch(rows, {
            start: "top 90%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                autoAlpha: 1,
                x: 0,
                duration: 1.2,
                stagger: 0.09,
                ease: "expo.out",
                overwrite: true,
              }),
          });
        }
      });
    },
    { scope }
  );
}
