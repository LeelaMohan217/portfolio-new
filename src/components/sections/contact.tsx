"use client";

import { ArrowUpRight, FileText } from "lucide-react";
import { useRef } from "react";
import { GithubIcon, LinkedinIcon } from "@/components/brand-icons";
import { SectionLabel } from "@/components/section-label";
import { Waypoint } from "@/components/scroll-cube";
import { Scribble } from "@/components/scribble";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/content/site";
import { useSectionReveal } from "@/hooks/use-section-reveal";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { CopyEmail } from "./copy-email";

const links = [
  {
    label: "LinkedIn",
    value: site.linkedin.replace(/^https?:\/\/(www\.)?/, ""),
    href: site.linkedin,
    icon: LinkedinIcon,
  },
  {
    label: "GitHub",
    value: site.github.replace(/^https?:\/\//, ""),
    href: site.github,
    icon: GithubIcon,
  },
  ...(site.resumeUrl
    ? [{ label: "Résumé", value: "Download PDF", href: site.resumeUrl, icon: FileText }]
    : []),
];

export function Contact() {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);

  // "Let's talk." grows to full size as the section arrives.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          "#contact-title",
          { scale: 0.7, transformOrigin: "0% 100%" },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 15%", scrub: 0.6 },
          }
        );
      });
    },
    { scope: root }
  );

  return (
    <section
      aria-labelledby="contact-title"
      className="sheet-edge relative z-40 -mt-10 overflow-hidden rounded-t-[2.5rem] bg-base pt-24 text-on-base md:-mt-16 md:rounded-t-[4rem] md:pt-36"
      data-sheet
      id="contact"
      ref={root}
    >
      <div className="relative mx-auto max-w-[110rem] px-5 sm:px-8">
        <SectionLabel>Contact</SectionLabel>

        <h2
          className="mt-8 font-semibold text-[clamp(5rem,21vw,21rem)] leading-[0.82] tracking-[-0.07em]"
          data-split
          id="contact-title"
        >
          Let&apos;s{" "}
          <span className="font-extralight text-brand">
            <Scribble>talk.</Scribble>
          </span>
        </h2>

        <div className="relative mt-16 grid gap-14 md:mt-24 md:grid-cols-12 md:gap-10">
          {/* Where the scroll cube rests in this section: centred in the gap
              between "Let's talk." and the details. */}
          <Waypoint className="bottom-full left-1/2 mb-2 size-20 -translate-x-1/2" />
          <div className="md:col-span-6" data-reveal>
            <p className="max-w-md text-pretty text-[18px] text-on-base/70 leading-relaxed">
              I&apos;m open to Java full stack and software engineering roles, and interesting
              backend problems. Got a role, a project or a question? My inbox is open.
            </p>
            {/* Email + an inline copy icon, on one line at every size. */}
            <div className="mt-8 flex items-center gap-3 sm:gap-4">
              <a
                className="group/mail inline-block min-w-0 whitespace-nowrap font-semibold text-[clamp(0.875rem,4.3vw,1.5rem)] tracking-[-0.03em] md:text-[clamp(1.125rem,2.3vw,2.25rem)]"
                href={`mailto:${site.email}`}
              >
                <span className="bg-[linear-gradient(var(--brand),var(--brand))] bg-[length:100%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-700 ease-out-expo group-hover/mail:bg-[length:0%_2px] group-hover/mail:bg-right-bottom">
                  {site.email}
                </span>
              </a>
              <CopyEmail email={site.email} />
            </div>
          </div>

          <ul className="space-y-3 md:col-span-5 md:col-start-8">
            {links.map(({ label, value, href, icon: Icon }) => (
              <li data-reveal-x="right" key={label}>
                <a
                  className="group/row flex items-center gap-4 py-3 transition-colors duration-500 hover:text-brand"
                  href={href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-[18px] tracking-tight">{label}</span>
                    <span className="block truncate text-[13px] opacity-70">{value}</span>
                  </span>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-on-brand transition-[background-color,color,rotate] duration-500 ease-out-expo group-hover/row:rotate-45 group-hover/row:bg-on-brand group-hover/row:text-brand">
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <SiteFooter className="mt-24 md:mt-36" />
    </section>
  );
}
