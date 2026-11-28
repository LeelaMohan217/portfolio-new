"use client";

import { Fragment, useRef } from "react";
import { SectionLabel } from "@/components/section-label";
import { Waypoint } from "@/components/scroll-cube";
import { Scribble } from "@/components/scribble";
import { skillGroups } from "@/content/skills";
import { useSectionReveal } from "@/hooks/use-section-reveal";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

export function Skills() {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Each row: skill names rise out of their masks, dots pop, label fades.
      mm.add(MOTION_OK, () => {
        for (const row of gsap.utils.toArray<HTMLElement>("[data-skill-row]", root.current)) {
          const q = gsap.utils.selector(row);
          gsap
            .timeline({ scrollTrigger: { trigger: row, start: "top 88%", once: true } })
            .from(q("[data-skill-label]"), { autoAlpha: 0, x: -30, duration: 0.9, ease: "expo.out" })
            .from(
              q("[data-skill-word]"),
              { yPercent: 115, rotate: 4, duration: 1.1, stagger: 0.08, ease: "expo.out" },
              0.05
            )
            .from(
              q("[data-skill-dot]"),
              { scale: 0, duration: 0.6, stagger: 0.08, ease: "back.out(3)" },
              0.35
            );
        }
      });

      // Desktop: alternate rows drift in opposite directions with scroll.
      mm.add(`${MOTION_OK} and (min-width: 768px)`, () => {
        gsap.utils.toArray<HTMLElement>("[data-drift]", root.current).forEach((line, i) => {
          const dir = i % 2 === 0 ? 1 : -1;
          gsap.fromTo(
            line,
            { xPercent: 3 * dir },
            {
              xPercent: -2 * dir,
              ease: "none",
              scrollTrigger: { trigger: line, start: "top bottom", end: "bottom top", scrub: 0.8 },
            }
          );
        });
      });
    },
    { scope: root }
  );

  return (
    <section
      aria-labelledby="skills-title"
      className="sheet-edge relative z-20 -mt-10 rounded-t-[2.5rem] bg-base py-24 md:-mt-16 md:rounded-t-[4rem] md:py-40"
      data-sheet
      id="skills"
      ref={root}
    >
      <div className="mx-auto max-w-[110rem] px-5 sm:px-8">
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          {/* Where the scroll cube rests in this section: centred in the gap
              between the heading and the rows. */}
          <Waypoint className="top-full left-1/2 mt-2 size-20 -translate-x-1/2" />
          <div>
            <SectionLabel>Skills</SectionLabel>
            <h2
              className="mt-8 font-semibold text-[clamp(2.75rem,7.5vw,7.5rem)] leading-[0.95] tracking-[-0.055em]"
              data-split
              id="skills-title"
            >
              The toolkit{" "}
              <span className="font-light text-brand tracking-[-0.05em]">
                <Scribble>I reach for</Scribble>
              </span>
            </h2>
          </div>
          <p className="max-w-xs text-[16px] text-on-base/60 leading-relaxed" data-reveal>
            A focused set of tools I use to design, build and ship, rather than a list of
            everything I have touched once.
          </p>
        </div>

        <ul className="mt-16 space-y-2 md:mt-24">
          {skillGroups.map((group, gi) => (
            <li className="overflow-hidden" data-skill-row key={group.id}>
              <div className="grid gap-4 px-5 py-7 md:grid-cols-12 md:items-center md:gap-8 md:px-10 md:py-10">
                <div className="flex items-baseline gap-4 md:col-span-3 md:block" data-skill-label>
                  <h3 className="font-medium text-[15px] text-on-base/60">
                    <span className="mr-2 font-medium text-brand tabular-nums">{gi + 1}.</span>
                    {group.title}
                  </h3>
                  <p className="text-[13px] text-on-base/40 md:mt-1">{group.summary}</p>
                </div>
                <div className="md:col-span-9">
                  <p
                    className="font-semibold text-[clamp(1.75rem,4.2vw,3.75rem)] leading-[1.08] tracking-[-0.045em]"
                    data-drift
                  >
                    {group.skills.map((skill, i) => (
                      <Fragment key={skill.name}>
                        {/*
                         * Name + its trailing dot never split across lines, so a
                         * dot can't start a line. Only the hovered skill turns
                         * orange.
                         */}
                        <span
                          className="group/skill inline-block cursor-default whitespace-nowrap"
                          title={skill.note}
                        >
                          {/* Mask: the name rises from below its own line. */}
                          <span className="-mx-[0.1em] -mb-[0.14em] inline-block overflow-hidden px-[0.1em] pb-[0.14em] align-bottom">
                            <span
                              className="inline-block transition-colors duration-300 group-hover/skill:text-brand"
                              data-skill-word
                            >
                              {skill.name}
                            </span>
                          </span>
                          {i < group.skills.length - 1 ? (
                            <span
                              aria-hidden="true"
                              className="ml-[0.28em] inline-block size-[0.16em] translate-y-[-0.22em] rounded-full bg-brand align-middle"
                              data-skill-dot
                            />
                          ) : null}
                        </span>{" "}
                      </Fragment>
                    ))}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
