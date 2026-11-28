"use client";

import { Fragment, useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const ROWS = [
  ["Java", "Spring Boot", "REST APIs", "Microservices", "PostgreSQL"],
  ["React", "Azure", "Redis", "Jenkins", "Liquibase", "OAuth2"],
];

/**
 * Two oversized lines of the stack that slide in opposite directions as the
 * page scrolls. Scroll-linked (scrub), so it only moves when the visitor does.
 * Purely decorative: the same list is in the Skills section, so it's hidden
 * from assistive tech.
 */
export function KineticBand() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const [top, bottom] = gsap.utils.toArray<HTMLElement>("[data-band-row]", root.current);
        const scrollTrigger = {
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        };
        gsap.fromTo(top, { xPercent: 0 }, { xPercent: -28, ease: "none", scrollTrigger });
        gsap.fromTo(bottom, { xPercent: -28 }, { xPercent: 0, ease: "none", scrollTrigger });
      });
    },
    { scope: root }
  );

  return (
    <div aria-hidden="true" className="overflow-hidden py-10 md:py-16" ref={root}>
      {ROWS.map((row, r) => (
        <div
          className={cn(
            "flex w-max items-center whitespace-nowrap font-semibold text-[clamp(3rem,9vw,9rem)] leading-[1.05] tracking-[-0.05em]",
            r === 1 && "text-on-base/25"
          )}
          data-band-row
          key={row[0]}
        >
          {/* Repeat the list so the line is always wider than the viewport. */}
          {[0, 1, 2].map((copy) => (
            <Fragment key={copy}>
              {row.map((item) => (
                <Fragment key={item}>
                  <span className={cn(r === 0 && item === "Java" && "text-brand")}>{item}</span>
                  <span className="mx-[0.35em] inline-block size-[0.18em] rounded-full bg-brand" />
                </Fragment>
              ))}
            </Fragment>
          ))}
        </div>
      ))}
    </div>
  );
}
