"use client";

import { useRef } from "react";
import { SectionLabel } from "@/components/section-label";
import { Waypoint } from "@/components/scroll-cube";
import { Scribble } from "@/components/scribble";
import { projects } from "@/content/projects";
import { useSectionReveal } from "@/hooks/use-section-reveal";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { KineticBand } from "./kinetic-band";
import { ProjectCard } from "./project-card";

/** Room kept above a pinned card for the fixed header. */
const HEADER_ROOM = 140;

export function Projects() {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);

  /*
   * In-place swap (large screens, motion on): all cards share one spot and
   * the list is pinned. Scrolling swaps them: the current card's details
   * lift away and its preview wipes up, then the next card's details rise in
   * and its preview opens, in the same place. Nothing slides over anything,
   * so the transparent cards never overlap. Only used when every card fits
   * the window height; otherwise (and on tablets, phones and with reduced
   * motion) the cards are a normal list. Re-checked on resize.
   */
  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const list = section.querySelector<HTMLElement>("[data-card-list]");
      const cards = gsap.utils.toArray<HTMLElement>("[data-card-inner]", section);
      if (!list || cards.length < 2) return;

      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (min-width: 1024px)`, () => {
        let swap: gsap.Context | null = null;

        const fits = () =>
          Math.max(...cards.map((c) => c.offsetHeight)) + HEADER_ROOM <= window.innerHeight;

        const build = () =>
          gsap.context((self) => {
            const info = cards.map((c) => c.querySelectorAll("[data-card-info] > *"));
            const stages = cards.map((c) => c.querySelector<HTMLElement>("[data-card-stage]"));
            const r = (stages[0] && getComputedStyle(stages[0]).borderTopLeftRadius) || "0px";
            const clip = (top: number, bottom: number) =>
              `inset(${top}% 0% ${bottom}% 0% round ${r})`;

            let current = 0;
            let running: gsap.core.Timeline | null = null;
            gsap.set(cards.slice(1), { autoAlpha: 0 });

            // A complete, timed swap (never left half-way when you stop
            // scrolling): the current card's details lift away and its
            // preview wipes up, then the next card fills the same spot.
            const show = (next: number) => {
              if (next === current) return;
              const prev = current;
              current = next;
              running?.kill();
              running = gsap
                .timeline()
                .to(info[prev], { y: -30, autoAlpha: 0, duration: 0.3, stagger: 0.03, ease: "power2.in" })
                .to(stages[prev], { clipPath: clip(0, 100), duration: 0.4, ease: "power2.in" }, 0)
                .set(cards, { autoAlpha: (j: number) => (j === next ? 1 : 0) })
                .fromTo(
                  info[next],
                  { y: 30, autoAlpha: 0 },
                  { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: "expo.out" }
                )
                .fromTo(
                  stages[next],
                  { clipPath: clip(100, 0) },
                  { clipPath: clip(0, 0), duration: 0.7, ease: "expo.out" },
                  "<"
                );
            };

            ScrollTrigger.create({
              trigger: list,
              pin: true,
              // Centred in the space below the header.
              start: () => `center ${(window.innerHeight + HEADER_ROOM / 2) / 2}px`,
              // Each card gets an equal, short stretch of scroll.
              end: () => `+=${(cards.length - 1) * window.innerHeight * 0.6}`,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (st) => {
                const next = Math.min(cards.length - 1, Math.floor(st.progress * cards.length));
                if (next !== current) self.add(() => show(next));
              },
            });
          });

        // The pin adds scroll room, so every trigger (including ones created
        // earlier, further down the page) must be re-ordered and re-measured.
        // Done on the next frame, never mid-commit: other sections may still
        // be creating their triggers (e.g. when React remounts the page), and
        // re-sorting under them breaks ScrollTrigger's bookkeeping.
        let frame = 0;
        const remeasure = () => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => {
            ScrollTrigger.sort();
            ScrollTrigger.refresh();
          });
        };

        const update = () => {
          const want = fits();
          if (want === Boolean(swap)) return;
          swap?.revert();
          swap = null;
          section.toggleAttribute("data-stack", want);
          if (want) swap = build();
          remeasure();
        };

        update();
        window.addEventListener("resize", update);
        return () => {
          cancelAnimationFrame(frame);
          window.removeEventListener("resize", update);
          swap?.revert();
          section.removeAttribute("data-stack");
        };
      });
    },
    { scope: root }
  );

  return (
    <section
      aria-labelledby="projects-title"
      className="relative z-20 bg-base pt-8 pb-24 md:pb-40"
      id="projects"
      ref={root}
    >
      <KineticBand />
      <div className="mx-auto max-w-[110rem] px-5 sm:px-8">
        <div className="relative flex flex-col gap-6 pt-8 pb-16 md:flex-row md:items-end md:justify-between md:pb-24">
          <div>
            <SectionLabel>Selected work</SectionLabel>
            <h2
              className="mt-8 font-semibold text-[clamp(2.75rem,7.5vw,7.5rem)] leading-[0.95] tracking-[-0.055em]"
              data-split
              id="projects-title"
            >
              Things I&apos;ve{" "}
              <span className="font-light text-brand tracking-[-0.05em]">
                <Scribble>built</Scribble>
              </span>
            </h2>
          </div>
          <p className="max-w-xs text-[16px] text-on-base/60 leading-relaxed" data-reveal>
            Representative builds across the backend and the front end: what each one does, how
            it&apos;s built and what I was responsible for.
          </p>
        </div>

        <div className="relative space-y-5 md:space-y-8" data-card-list>
          {/* Where the scroll cube rests in this section: left, just above
              the cards. It's inside the (pinned) list so the cube stays put
              while the cards swap. */}
          <Waypoint className="bottom-full left-0 mb-2 size-20" />
          {projects.map((project) => (
            // Stacked in one spot while the section has [data-stack] (see globals.css).
            <div data-card key={project.slug}>
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
