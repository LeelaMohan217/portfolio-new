"use client";

import { ArrowLeft, ArrowUpRight, Lock } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { ProjectPreview } from "@/components/sections/project-preview";
import { SectionLabel } from "@/components/section-label";
import { SiteFooter } from "@/components/site-footer";
import type { Project } from "@/content/projects";
import { useSectionReveal } from "@/hooks/use-section-reveal";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

/**
 * Full project page: intro, large preview, overview, everything built,
 * stack, and a link on to the next project.
 */
export function ProjectDetail({ project, next }: { project: Project; next: Project }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  useSectionReveal(root);

  // Preview opens upward on load, then its artwork drifts with scroll.
  useGSAP(
    () => {
      const el = stage.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const r = getComputedStyle(el).borderTopLeftRadius || "0px";
        gsap.fromTo(
          el,
          { clipPath: `inset(100% 0% 0% 0% round ${r})` },
          { clipPath: `inset(0% 0% 0% 0% round ${r})`, duration: 1.4, delay: 0.3, ease: "expo.inOut" }
        );
        gsap.fromTo(
          el.querySelector("[data-art-drift]"),
          { yPercent: 5 },
          {
            yPercent: -5,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.5 },
          }
        );
      });
    },
    { scope: root }
  );

  const meta = [
    { label: "Role", value: project.role },
    { label: "Company", value: project.company },
    { label: "Timeline", value: project.year },
    { label: "Type", value: project.privateNote },
  ];

  return (
    <div ref={root}>
      {/* Intro */}
      <section aria-labelledby="project-title" className="mx-auto max-w-[110rem] px-5 pt-28 sm:px-8 md:pt-36" id="top">
        <Link
          className="group inline-flex h-11 items-center gap-2 rounded-full border border-on-base/15 pr-5 pl-2 text-[14px] text-on-base/75 transition-colors hover:border-brand hover:text-on-base"
          data-reveal
          href="/#projects"
        >
          <span className="grid size-8 place-items-center rounded-full bg-on-base/8 transition-transform duration-500 ease-out-expo group-hover:-translate-x-0.5">
            <ArrowLeft aria-hidden="true" className="size-4" />
          </span>
          All projects
        </Link>

        <p className="mt-10 flex flex-wrap items-center gap-3" data-reveal>
          <span className="font-extralight text-5xl text-brand leading-none tracking-[-0.06em]">{project.index}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-on-base/15 px-3 py-1 text-[12px] text-on-base/60">
            <Lock aria-hidden="true" className="size-3" />
            {project.privateNote}
          </span>
        </p>

        <h1
          className="mt-6 font-semibold text-[clamp(3rem,10vw,9.5rem)] leading-[0.9] tracking-[-0.06em]"
          data-split
          id="project-title"
        >
          {project.title}
        </h1>
        <p className="mt-5 max-w-3xl text-[clamp(1.125rem,2vw,1.5rem)] text-brand" data-reveal>
          {project.tagline}
        </p>

        <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 md:mt-16 md:grid-cols-4">
          {meta.map((m) => (
            <div data-reveal key={m.label}>
              <dt className="text-[12px] text-on-base/45">{m.label}</dt>
              <dd className="mt-1.5 font-medium text-[15px] md:text-[17px]">{m.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Preview */}
      <section aria-label="Project preview" className="mx-auto mt-14 max-w-[110rem] px-5 sm:px-8 md:mt-20">
        <div
          aria-hidden="true"
          // Capped width keeps the generated artwork at a readable scale.
          className="group relative mx-auto aspect-[4/3] w-full max-w-5xl overflow-hidden rounded-[1.75rem] bg-ink-2 sm:aspect-[16/10] md:rounded-[2.5rem]"
          ref={stage}
        >
          <div className="absolute -right-1/4 -bottom-1/3 h-3/4 w-3/4 rounded-full bg-brand/10 blur-[100px]" />
          <div className="project-art project-art--open absolute inset-0">
            <div className="absolute inset-0" data-art-drift>
              <ProjectPreview kind={project.preview} />
            </div>
          </div>
        </div>
      </section>

      {/* Overview */}
      <section aria-labelledby="overview-title" className="mx-auto max-w-[110rem] px-5 py-24 sm:px-8 md:py-36">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <SectionLabel>Overview</SectionLabel>
            <h2 className="sr-only" id="overview-title">
              Overview
            </h2>
          </div>
          <div className="space-y-6 md:col-span-8">
            {project.overview.map((p) => (
              <p
                className="text-pretty text-[clamp(1.25rem,2.1vw,1.875rem)] text-on-base/80 leading-[1.45] tracking-[-0.015em]"
                data-reveal
                key={p.slice(0, 24)}
              >
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* What I built */}
      <section aria-labelledby="built-title" className="mx-auto max-w-[110rem] px-5 sm:px-8">
        <SectionLabel>What I built</SectionLabel>
        <h2
          className="mt-8 font-semibold text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.95] tracking-[-0.05em]"
          data-split
          id="built-title"
        >
          Highlights
        </h2>
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 md:mt-16">
          {project.highlights.map((h, i) => (
            <li
              className="flex flex-col py-4 md:py-6"
              data-reveal
              key={h.title}
            >
              <span className="font-extralight text-4xl text-brand tabular-nums tracking-[-0.05em]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 font-semibold text-[clamp(1.25rem,1.8vw,1.5rem)] leading-tight tracking-[-0.03em]">
                {h.title}
              </h3>
              <p className="mt-3 text-[15px] text-on-base/65 leading-relaxed">{h.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Stack */}
      <section aria-labelledby="stack-title" className="mx-auto max-w-[110rem] px-5 py-24 sm:px-8 md:py-36">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <SectionLabel>Tech stack</SectionLabel>
            <h2 className="sr-only" id="stack-title">
              Tech stack
            </h2>
          </div>
          <ul className="flex flex-wrap gap-2.5 md:col-span-8">
            {project.stack.map((s) => (
              <li
                className="rounded-full border border-on-base/15 px-4 py-2 font-medium text-[clamp(0.95rem,1.4vw,1.125rem)] transition-colors duration-300 hover:border-brand hover:text-brand"
                data-reveal
                key={s}
              >
                {s}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Next project */}
      <section aria-label="Next project" className="mx-auto max-w-[110rem] px-5 pb-24 sm:px-8 md:pb-36">
        <Link
          className="group block py-6 md:py-10"
          data-reveal
          href={`/projects/${next.slug}`}
        >
          <span className="text-[13px] text-on-base/50">Next project</span>
          <span className="mt-4 flex items-end justify-between gap-6">
            <span>
              <span className="block font-semibold text-[clamp(2.5rem,7vw,6.5rem)] leading-[0.95] tracking-[-0.055em] transition-colors duration-500 group-hover:text-brand">
                {next.title}
              </span>
              <span className="mt-3 block text-[15px] text-on-base/60">{next.tagline}</span>
            </span>
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand text-on-brand transition-[rotate] duration-500 ease-out-expo group-hover:rotate-45 md:size-20">
              <ArrowUpRight aria-hidden="true" className="size-6 md:size-8" />
            </span>
          </span>
        </Link>
      </section>

      <SiteFooter />
    </div>
  );
}
