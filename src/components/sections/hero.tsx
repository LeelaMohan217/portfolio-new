"use client";

import { MapPin } from "lucide-react";
import { useRef } from "react";
import SlideTextButton from "@/components/kokonutui/slide-text-button";
import { site } from "@/content/site";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { HeroPortrait } from "./hero-portrait";

/** Blue pill set inline with the name. */
function Pill({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-grid h-[0.6em] w-[1.35em] shrink-0 place-items-center rounded-full bg-brand text-on-brand sm:w-[1.6em]",
        className
      )}
      data-pill
      style={{ transform: "rotate(-6deg)" }}
    >
      <span className="font-mono font-medium text-[0.13em] tracking-normal" data-pill-label>
        {"{ java }"}
      </span>
    </span>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

        // 1. Name: characters rise out of a mask.
        const parts = gsap.utils.toArray<HTMLElement>("[data-name-part]", root.current);
        gsap.set(q("[data-name]"), { autoAlpha: 1 });
        parts.forEach((part, i) => {
          SplitText.create(part, {
            type: "chars",
            mask: "chars",
            charsClass: "split-char",
            aria: "none",
            autoSplit: true,
            onSplit: (self) => {
              const t = gsap.from(self.chars, {
                yPercent: 115,
                duration: 1.3,
                stagger: 0.035,
                ease: "expo.out",
              });
              tl.add(t, 0.15 + i * 0.12);
              return t;
            },
          });
        });

        // 2. The pill grows out of nothing, then its label settles in.
        tl.fromTo(
          q("[data-pill]"),
          { scale: 0, rotate: -25 },
          { scale: 1, rotate: -6, duration: 1.2, ease: "back.out(1.6)" },
          0.55
        ).from(q("[data-pill-label]"), { autoAlpha: 0, y: 12, duration: 0.6 }, "-=0.6");

        // 3. Supporting copy.
        tl.fromTo(
          q("[data-rise]"),
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08 },
          0.5
        );

        // Scroll exit: the hero recedes as the next section slides over it.
        gsap.to(q("[data-hero-inner]"), {
          scale: 0.92,
          yPercent: 6,
          opacity: 0.25,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "bottom bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    },
    { scope: root }
  );

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden"
      id="top"
      ref={root}
    >

      {/*
       * Laptop and up (lg): intro + actions share the top row, and the name
       * fills the rest of the first screen.
       *
       * Phones and tablets: one column in reading order. Status line, the
       * dot visual, the name as the anchor, then the intro as a lead line and
       * the two actions. The top-row wrappers become `display: contents` so
       * their children can be re-ordered as items of this column; the
       * markup (and the laptop layout) stays the same.
       *
       * The hero is one overlap taller than the viewport so the next
       * section's rounded top slides in just below the fold, and the name's
       * size is capped by viewport height so it always fits the first screen.
       */}
      <div
        className="mx-auto flex min-h-[88svh] max-w-[110rem] origin-top flex-col px-5 lg:relative pt-28 pb-20 sm:min-h-[calc(100svh+2.5rem)] sm:px-8 sm:pt-28 sm:pb-[4.5rem] md:min-h-[calc(100svh+4rem)] md:pb-24 lg:pt-24"
        data-hero-inner
      >
        <div className="max-lg:contents lg:flex lg:flex-row lg:items-start lg:justify-between lg:gap-6">
          <p
            className="max-w-md text-pretty text-[16px] text-on-base/75 leading-relaxed max-lg:order-4 max-lg:mt-7 md:text-[18px] lg:max-w-sm lg:text-[15px]"
            data-intro
            data-rise
          >
            <span className="text-on-base">Java full stack developer</span> building reliable
            backends, REST APIs and modern web apps.
          </p>
          <div className="max-lg:contents lg:flex lg:shrink-0 lg:flex-col lg:items-end lg:gap-4">
          <div
            className="relative flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-on-base/70 max-lg:order-1 sm:text-[14px]"
            data-intro
            data-rise
          >
            {/* Tablets: the cube starts at the open right end of this line
                (the dot visual is too wide to leave room beside it). */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-0 hidden size-16 -translate-y-1/2 md:block lg:hidden"
              data-waypoint
            />
            {site.available ? (
              <span className="inline-flex items-center gap-2">
                <span aria-hidden="true" className="relative flex size-2">
                  <span className="absolute inline-flex size-full rounded-full bg-brand opacity-70 motion-safe:animate-ping [animation-iteration-count:3]" />
                  <span className="relative inline-flex size-2 rounded-full bg-brand" />
                </span>
                {site.availabilityLabel}
              </span>
            ) : null}
            {site.location ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin aria-hidden="true" className="size-3.5" />
                {site.location}
              </span>
            ) : null}
          </div>
          {/* Phones and tablets: an even two-column pair under the intro.
              Laptop: natural widths in the top row. */}
          <div
            className="grid grid-cols-2 gap-3 max-lg:order-5 max-lg:mt-7 sm:max-w-md lg:flex lg:max-w-none lg:items-center"
            data-intro
            data-rise
          >
            <SlideTextButton
              animateIn={false}
              className="h-12 w-full min-w-0 whitespace-nowrap rounded-full bg-on-base px-4 text-(color:--color-base) text-[14px] tracking-tight hover:bg-on-base/90 sm:px-7 sm:text-[15px] md:min-w-0 lg:w-auto dark:bg-on-base dark:text-(color:--color-base) dark:hover:bg-on-base/90"
              href="#projects"
              hoverText="See my work"
              text="View projects"
            />
            <SlideTextButton
              animateIn={false}
              className="h-12 w-full min-w-0 whitespace-nowrap rounded-full border-on-base/20 px-4 text-[14px] tracking-tight sm:px-7 sm:text-[15px] md:min-w-0 lg:w-auto"
              href="#contact"
              hoverText="Say hello"
              text="Contact me"
              variant="ghost"
            />
          </div>
          </div>
        </div>

        {/* Fills whatever space is left above the name. */}
        <div className="min-h-0 flex-1 max-lg:relative max-lg:order-2 lg:flex lg:flex-col">
          {/* Phones and tablets: the particle portrait fills this gap.
              Laptop and up: it fills the first screen as a backdrop behind
              the name (z below the scroll cube). */}
          <HeroPortrait className="pointer-events-none absolute inset-0 lg:top-16 lg:bottom-10 lg:-z-20 lg:opacity-70" />
          {/* Laptop and up: where the scroll cube starts, the open space at
              the left of this gap, sized to it (so it never overlaps the
              name). The route then zigzags: right, centre, left, right,
              centre. */}
          <div className="relative hidden flex-1 lg:block">
            <span
              aria-hidden="true"
              className="absolute top-1/2 left-[3%] aspect-square h-[65%] max-h-44 -translate-y-1/2"
              data-waypoint
            />
          </div>
        </div>

        {/*
         * Two lines: first name, then pill + last name. The size is the
         * tightest of three limits:
         *   width   the widest line is ~5.6em, so (content width) / 5.6;
         *   column  18.75rem keeps it inside the 110rem content column;
         *   height  both lines fit on the first screen (below lg the intro
         *           and actions sit under the name, so a little more room is
         *           reserved).
         */}
        <h1
          className="mt-auto whitespace-nowrap pt-10 font-semibold text-[calc((100vw-2.5rem)/5.6)] leading-[0.84] tracking-[-0.065em] max-lg:order-3 sm:pt-6 sm:text-[clamp(3.5rem,min(calc((100vw-4rem)/5.6),calc((100svh-22rem)/1.75)),18.75rem)] lg:text-[clamp(3.5rem,min(calc((100vw-4rem)/5.6),calc((100svh-17rem)/1.75)),18.75rem)]"
          id="hero-title"
        >
          <span className="sr-only">{site.name}</span>
          <span aria-hidden="true" className="block" data-intro data-name>
            <span className="block" data-name-part>
              {site.firstName}
            </span>
            <span className="flex items-center justify-end gap-[0.12em]">
              <Pill />
              <span className="text-on-base/90" data-name-part>
                {site.lastName}
              </span>
            </span>
          </span>
        </h1>
      </div>
    </section>
  );
}
