"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { SectionLabel } from "@/components/section-label";
import { Waypoint } from "@/components/scroll-cube";
import { Scribble } from "@/components/scribble";
import { experience } from "@/content/experience";
import { projects } from "@/content/projects";
import { useSectionReveal } from "@/hooks/use-section-reveal";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const showPlaceholderHints = process.env.NODE_ENV !== "production";

/**
 * Experience, in the same style as the project cards: the role's essentials
 * on the left, and a "terminal" panel on the right listing what I do there.
 * No fill or outline; each card stays within one screen.
 */
export function Experience() {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);

  // Each terminal panel opens upward, then its log lines appear in order.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        for (const panel of gsap.utils.toArray<HTMLElement>("[data-terminal]", root.current)) {
          const r = getComputedStyle(panel).borderTopLeftRadius || "0px";
          gsap
            .timeline({ scrollTrigger: { trigger: panel, start: "top 85%", once: true } })
            .fromTo(
              panel,
              { clipPath: `inset(100% 0% 0% 0% round ${r})` },
              { clipPath: `inset(0% 0% 0% 0% round ${r})`, duration: 1.2, ease: "expo.inOut" }
            )
            .from(
              panel.querySelectorAll("[data-log-line]"),
              { autoAlpha: 0, x: -16, duration: 0.6, stagger: 0.08, ease: "expo.out" },
              "-=0.5"
            );
        }
      });
    },
    { scope: root }
  );

  return (
    <section
      aria-labelledby="experience-title"
      className="sheet-edge relative z-30 -mt-10 rounded-t-[2.5rem] bg-contrast py-24 text-on-contrast md:-mt-16 md:rounded-t-[4rem] md:py-40"
      data-sheet
      id="experience"
      ref={root}
    >
      <div className="mx-auto max-w-[110rem] px-5 sm:px-8">
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          {/* Where the scroll cube rests in this section. */}
          <Waypoint className="-top-6 right-0 size-20 lg:size-24" />
          <div>
            <SectionLabel tone="contrast">Experience</SectionLabel>
            <h2
              className="mt-8 font-semibold text-[clamp(2.75rem,7.5vw,7.5rem)] leading-[0.95] tracking-[-0.055em]"
              data-split
              id="experience-title"
            >
              Where I&apos;ve <span className="font-light text-brand tracking-[-0.05em]">
                <Scribble>worked</Scribble>
              </span>
            </h2>
          </div>
          <p className="max-w-xs text-[16px] text-on-contrast/60 leading-relaxed" data-reveal>
            2+ years building enterprise Java applications.
          </p>
        </div>

        <ol className="mt-12 space-y-16 md:mt-20">
          {experience.map((job) => {
            // Projects shipped in this role link to their own pages.
            const shipped = projects.filter((p) => p.company === job.company);
            const meta = [
              ["Year", job.period],
              ["Role", job.role],
              ["Location", job.location ?? "Remote"],
            ];
            return (
              <li
                className="grid gap-6 sm:gap-8 lg:min-h-[min(68svh,560px)] lg:grid-cols-12 lg:gap-12"
                key={job.id}
              >
                {/* Left: the essentials */}
                <div className="flex flex-col justify-center lg:col-span-5">
                  {showPlaceholderHints && job.placeholder ? (
                    <span className="mb-4 w-fit rounded-full border border-on-base/20 border-dashed px-2.5 py-0.5 text-[11px] text-on-base/50">
                      placeholder, edit src/content/experience.ts
                    </span>
                  ) : null}
                  <h3
                    className="font-semibold text-[clamp(1.875rem,4.6vw,4.75rem)] uppercase leading-[0.9] tracking-[-0.04em]"
                    data-reveal
                  >
                    {job.company}
                  </h3>

                  <dl className="mt-6 grid grid-cols-3 gap-x-4 md:mt-10" data-reveal>
                    {meta.map(([label, value]) => (
                      <div key={label}>
                        <dt className="font-mono text-[11px] text-on-base/45 uppercase tracking-[0.18em]">
                          {label}
                        </dt>
                        <dd className="mt-2 text-[14px] leading-snug sm:text-[16px]">{value}</dd>
                      </div>
                    ))}
                  </dl>

                  <p
                    className="mt-6 line-clamp-2 max-w-xl min-[360px]:line-clamp-3 text-pretty text-[15px] text-on-base/65 leading-relaxed sm:text-[17px] md:mt-10"
                    data-reveal
                  >
                    {job.summary}
                  </p>

                  {shipped.length ? (
                    <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 md:mt-10" data-reveal>
                      {shipped.map((p) => (
                        <Link
                          className="group inline-flex items-center gap-2 font-mono text-[12px] text-brand uppercase tracking-[0.2em]"
                          href={`/projects/${p.slug}`}
                          key={p.slug}
                        >
                          {p.title}
                          <ArrowUpRight
                            aria-hidden="true"
                            className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>

                {/* Right: what I do, as a terminal-style log */}
                <div
                  className="flex flex-col overflow-hidden rounded-[1.5rem] ring-1 ring-on-base/10 ring-inset md:rounded-[2rem] lg:col-span-7"
                  data-terminal
                >
                  <div className="flex items-center gap-2 px-5 pt-5 sm:px-7 sm:pt-6">
                    <span className="size-2 rounded-full bg-on-base/15" />
                    <span className="size-2 rounded-full bg-on-base/15" />
                    <span className="size-2 rounded-full bg-brand" />
                    <span className="ml-2 font-mono text-[11px] text-on-base/40 sm:text-[12px]">
                      {job.company.split(" ")[0].toLowerCase()} / work.log
                    </span>
                  </div>

                  <ol className="flex flex-1 flex-col justify-center space-y-3 px-5 py-5 font-mono text-[12.5px] leading-relaxed sm:space-y-4 sm:px-7 sm:py-8 sm:text-[14px]">
                    {job.points.map((p, i) => (
                      <li
                        // Small phones show the first two or three so the card fits one screen.
                        className={cn(
                          "flex gap-4",
                          i === 2 && "hidden min-[360px]:flex",
                          i >= 3 && "hidden sm:flex"
                        )}
                        data-log-line
                        key={p}
                      >
                        <span className="shrink-0 text-brand tabular-nums">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="text-on-base/80">{p}</span>
                      </li>
                    ))}
                    <li aria-hidden="true" className="flex gap-4 text-on-base/35" data-log-line>
                      <span className="shrink-0">{">"}</span>
                      <span className="inline-flex items-center gap-1.5">
                        still shipping
                        <span className="inline-block h-[1.1em] w-[0.55em] bg-brand/80" />
                      </span>
                    </li>
                  </ol>

                  {/* Phones: hidden to keep the card within one screen (stack is in Skills). */}
                  <ul className="hidden flex-wrap gap-2 px-5 pb-6 sm:flex sm:px-7 sm:pb-7">
                    {job.stack.map((s) => (
                      <li
                        className="rounded-md bg-ink px-2.5 py-1 font-mono text-[11px] text-on-base/60 sm:text-[12px]"
                        key={s}
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
