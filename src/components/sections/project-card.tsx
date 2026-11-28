"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { type PointerEvent, useRef } from "react";
import type { Project } from "@/content/projects";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { ProjectPreview } from "./project-preview";

const DESKTOP_MOTION = `${MOTION_OK} and (hover: hover) and (min-width: 768px)`;

export const PROJECT_TONES = {
  // No fill and no outline: the card sits directly on the black page.
  brand: {
    card: "text-on-base",
    accent: "text-brand",
  },
  raised: {
    card: "text-on-base",
    accent: "text-brand",
  },
} as const;

/**
 * Compact project card for the home page: the essentials plus a preview,
 * sized to fit the screen. The whole card links to /projects/<slug>.
 */
export function ProjectCard({ project }: { project: Project }) {
  const card = useRef<HTMLAnchorElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const movers = useRef<{
    base: [gsap.QuickToFunc, gsap.QuickToFunc];
    detail: [gsap.QuickToFunc, gsap.QuickToFunc];
  } | null>(null);
  const t = PROJECT_TONES[project.tone];

  // Entrance (all sizes): card rises and settles from a slight tilt, details
  // stagger in, preview opens upward; the artwork then drifts with scroll.
  useGSAP(
    () => {
      const el = card.current;
      const stageEl = stage.current;
      if (!el || !stageEl) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(el);
        const r = getComputedStyle(stageEl).borderTopLeftRadius || "0px";
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true } })
          .from(el, { y: 140, rotate: 2.5, transformOrigin: "0% 100%", duration: 1.3, ease: "expo.out" })
          .from(
            q("[data-card-info] > *"),
            { y: 40, autoAlpha: 0, duration: 1, stagger: 0.07, ease: "expo.out" },
            0.25
          )
          .fromTo(
            stageEl,
            { clipPath: `inset(100% 0% 0% 0% round ${r})` },
            { clipPath: `inset(0% 0% 0% 0% round ${r})`, duration: 1.2, ease: "expo.inOut" },
            0.15
          );
        gsap.fromTo(
          q("[data-art-drift]"),
          { yPercent: 6 },
          {
            yPercent: -6,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.5 },
          }
        );
      });

      // Pointer depth on the preview layers (desktop).
      mm.add(DESKTOP_MOTION, () => {
        const q = gsap.utils.selector(stageEl);
        const qt = (target: Element, prop: "x" | "y") =>
          gsap.quickTo(target, prop, { duration: 0.9, ease: "power3.out" });
        const base = q("[data-layer='base']")[0];
        const detail = q("[data-layer='detail']")[0];
        movers.current = {
          base: [qt(base, "x"), qt(base, "y")],
          detail: [qt(detail, "x"), qt(detail, "y")],
        };
        return () => {
          movers.current = null;
        };
      });
    },
    { scope: card }
  );

  // quickTo() reuses tweens created in the context above: no contextSafe().
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const m = movers.current;
    if (!m || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    m.base[0](nx * -12);
    m.base[1](ny * -10);
    m.detail[0](nx * 22);
    m.detail[1](ny * 16);
  };
  const onLeave = () => {
    const m = movers.current;
    if (!m) return;
    for (const fn of [...m.base, ...m.detail]) fn(0);
  };

  return (
    <Link
      aria-label={`${project.title}: ${project.tagline}. View project`}
      className={cn(
        // Height comes from the (short) content, with a minimum on desktop, so
        // nothing can be clipped. Details live on the project page.
        "group grid gap-8 overflow-hidden py-6 sm:py-8 lg:min-h-[min(68svh,560px)] lg:grid-cols-12 lg:gap-12 lg:py-12",
        t.card
      )}
      data-card-inner
      href={`/projects/${project.slug}`}
      ref={card}
    >
      <div className="flex flex-col justify-center lg:col-span-5" data-card-info>
        <h3 className="font-semibold text-[clamp(2.5rem,4.6vw,4.75rem)] uppercase leading-[0.9] tracking-[-0.04em]">
          {project.title}
        </h3>

        <dl className="mt-8 grid grid-cols-3 gap-x-5 md:mt-10">
          {[
            ["Year", project.year],
            ["Role", project.role],
            ["Company", project.company],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="font-mono text-[11px] text-on-base/45 uppercase tracking-[0.18em]">{label}</dt>
              <dd className="mt-2 text-[15px] leading-snug sm:text-[16px]">{value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-8 line-clamp-3 max-w-xl text-pretty text-[16px] text-on-base/65 leading-relaxed md:mt-10 sm:text-[17px]">
          {project.summary}
        </p>

        <span
          className={cn(
            "mt-8 inline-flex w-fit items-center gap-2 font-mono text-[12px] uppercase tracking-[0.2em] md:mt-10",
            t.accent
          )}
        >
          View project
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </div>

      {/* Pointer handlers drive decorative depth only. */}
      <div
        aria-hidden="true"
        data-card-stage
        className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] ring-1 ring-on-base/10 ring-inset md:rounded-[2rem] lg:col-span-7 lg:aspect-auto"
        onPointerLeave={onLeave}
        onPointerMove={onMove}
        ref={stage}
      >
        <div className="project-art absolute inset-0 transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.03]">
          {/* GSAP owns this wrapper's transform; CSS owns the hover scale. */}
          <div className="absolute inset-0" data-art-drift>
            <ProjectPreview kind={project.preview} />
          </div>
        </div>
      </div>
    </Link>
  );
}
