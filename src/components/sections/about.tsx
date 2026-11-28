"use client";

import { Boxes, Coffee, Database, Layers, Rocket, Server } from "lucide-react";
import { useRef } from "react";
import { SectionLabel } from "@/components/section-label";
import { Waypoint } from "@/components/scroll-cube";
import { site } from "@/content/site";
import { useSectionReveal } from "@/hooks/use-section-reveal";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";

const FOCUS = [
  {
    icon: Server,
    title: "Java & Spring Boot",
    body: "Services with clear boundaries, sensible defaults and predictable behaviour.",
  },
  {
    icon: Boxes,
    title: "REST APIs & microservices",
    body: "Contracts that are easy to consume, validate and evolve over time.",
  },
  {
    icon: Database,
    title: "Database design & SQL",
    body: "Relational schemas, constraints and queries that stay correct and fast.",
  },
  {
    icon: Layers,
    title: "Full-stack development",
    body: "React interfaces built on top of the APIs I design.",
  },
  {
    icon: Rocket,
    title: "Build, test, deploy, maintain",
    body: "Owning features from the first commit through to production support.",
  },
];

/** Inline pill that sits inside the statement text. */
function Chip({ icon: Icon, children }: { icon: typeof Server; children: React.ReactNode }) {
  return (
    <span
      className="mx-[0.08em] inline-flex translate-y-[-0.06em] items-center gap-[0.25em] rounded-full bg-on-contrast px-[0.45em] py-[0.08em] align-middle text-[0.62em] text-contrast tracking-[-0.02em]"
      data-chip
    >
      <Icon aria-hidden="true" className="size-[0.8em] text-brand" />
      {children}
    </span>
  );
}

export function About() {
  const root = useRef<HTMLElement>(null);
  const statement = useRef<HTMLParagraphElement>(null);
  useSectionReveal(root);

  // The statement is "read in" with scroll: words lift and light up one by
  // one, and the inline chips pop in as the reading reaches them.
  useGSAP(
    () => {
      const el = statement.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const reading = { trigger: el, start: "top 80%", end: "bottom 50%", scrub: 0.5 };
        SplitText.create(el, {
          type: "words",
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(
              self.words,
              { opacity: 0.12, yPercent: 35 },
              { opacity: 1, yPercent: 0, ease: "none", stagger: 0.1, scrollTrigger: reading }
            ),
        });
        gsap.from(gsap.utils.toArray("[data-chip]", el), {
          scale: 0,
          rotate: -14,
          ease: "back.out(2)",
          stagger: 0.35,
          scrollTrigger: reading,
        });
      });
    },
    { scope: root }
  );

  return (
    <section
      aria-labelledby="about-title"
      className="sheet-edge relative z-10 -mt-10 rounded-t-[2.5rem] bg-contrast py-24 text-on-contrast md:-mt-16 md:rounded-t-[4rem] md:py-40"
      data-sheet
      id="about"
      ref={root}
    >
      <div className="relative mx-auto max-w-[110rem] px-5 sm:px-8">
        {/* Where the scroll cube rests in this section: right of the statement. */}
        <Waypoint className="top-24 right-8 size-36 lg:size-44" />
        <h2 className="sr-only" id="about-title">
          About
        </h2>
        <SectionLabel tone="contrast">About me</SectionLabel>

        <p
          className="mt-10 max-w-[22ch] font-semibold text-[clamp(2.25rem,6.2vw,6rem)] leading-[1.02] tracking-[-0.045em] md:max-w-[19ch]"
          ref={statement}
        >
          I build the parts of software people rarely see:{" "}
          <Chip icon={Coffee}>Java</Chip> services, <Chip icon={Boxes}>APIs</Chip> and{" "}
          <Chip icon={Database}>data</Chip> models, and I care{" "}
          <span className="font-light text-brand">how it feels</span> when
          they do.
        </p>

        <div className="mt-24 grid gap-12 md:mt-36 md:grid-cols-12">
          <div className="space-y-10 md:col-span-4">
            <p className="max-w-xs text-[17px] text-on-contrast/65 leading-relaxed" data-reveal>
              I&apos;m a Java developer with 2+ years of experience, currently at{" "}
              <span className="text-on-contrast">Shvintech</span>, building enterprise
              microservices with Spring Boot, REST APIs and PostgreSQL, deployed on Azure. I also
              work across the stack in React, so I think about how an API feels to the people
              consuming it.
            </p>

            <div className="max-w-xs" data-reveal>
              <h3 className="text-[12px] text-on-contrast/45">Certifications</h3>
              <ul className="mt-3 space-y-2 text-[15px] text-on-contrast/80">
                {site.certifications.map((c) => (
                  <li className="flex gap-3" key={c}>
                    <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-brand" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            <div className="max-w-xs" data-reveal>
              <h3 className="text-[12px] text-on-contrast/45">Education</h3>
              <p className="mt-3 text-[15px] text-on-contrast/80 leading-relaxed">
                <span className="font-medium text-on-contrast">{site.education.degree}</span>
                <br />
                {site.education.school}
                <br />
                <span className="text-on-contrast/50">{site.education.period}</span>
              </p>
            </div>
          </div>

          <ol className="space-y-10 md:col-span-8 md:space-y-12">
            {FOCUS.map(({ icon: Icon, title, body }, i) => (
              <li className="group flex gap-5 md:gap-8" data-reveal-x key={title}>
                <span className="w-10 shrink-0 pt-1 font-light text-3xl text-brand tabular-nums tracking-tight md:w-14 md:text-4xl">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <h3 className="flex items-center gap-3 font-semibold text-[clamp(1.5rem,2.6vw,2.25rem)] leading-tight tracking-[-0.035em]">
                    {title}
                    <Icon
                      aria-hidden="true"
                      className="size-5 -translate-x-2 text-brand opacity-0 transition-[opacity,translate] duration-500 ease-out-expo group-hover:translate-x-0 group-hover:opacity-100"
                    />
                  </h3>
                  <p className="mt-2 max-w-lg text-[16px] text-on-contrast/60 leading-relaxed">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
