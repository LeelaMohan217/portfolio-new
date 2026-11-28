"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { navItems, type SectionId, site } from "@/content/site";
import { gsap, MOTION_OK, REDUCED, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { cn } from "@/lib/utils";

const RING_R = 21;
const RING_C = 2 * Math.PI * RING_R;

function prefersReducedMotion() {
  return window.matchMedia(REDUCED).matches;
}

const initials = site.name
  .split(" ")
  .map((part) => part[0])
  .join("");

export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const navList = useRef<HTMLUListElement>(null);
  const navPill = useRef<HTMLLIElement>(null);
  const [active, setActive] = useState<SectionId | null>(null);
  const [open, setOpen] = useState(false);

  // Scroll progress ring, header entrance and active-section tracking.
  useGSAP(
    () => {
      gsap.fromTo(
        ringRef.current,
        { strokeDashoffset: RING_C },
        {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: { start: 0, end: "max", scrub: prefersReducedMotion() ? true : 0.4 },
        }
      );

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          "[data-header-item]",
          { autoAlpha: 0, y: -16 },
          { autoAlpha: 1, y: 0, duration: 1, stagger: 0.06, delay: 0.3 }
        );
      });

      for (const { id } of navItems) {
        const section = document.getElementById(id);
        if (!section) continue;
        ScrollTrigger.create({
          trigger: section,
          start: "top 45%",
          end: "bottom 45%",
          onToggle: (self) => {
            if (self.isActive) setActive(id);
            else if (id === navItems[0].id && self.direction < 0) setActive(null);
          },
        });
      }
    },
    { scope: headerRef }
  );

  // Active-section indicator: one pill that glides and resizes between nav
  // items as the active section changes (instead of each item swapping its
  // own background). First placement and resizes snap; changes animate.
  const pillPlaced = useRef(false);
  const activeRef = useRef(active);
  const placePill = (animate: boolean) => {
    const list = navList.current;
    const pill = navPill.current;
    if (!list || !pill) return;
    const id = activeRef.current;
    const item = id ? list.querySelector<HTMLElement>(`[data-nav-id="${id}"]`) : null;
    const vars = item ? { x: item.offsetLeft, width: item.offsetWidth, autoAlpha: 1 } : { autoAlpha: 0 };
    if (!animate || prefersReducedMotion()) gsap.set(pill, { ...vars, overwrite: true });
    else gsap.to(pill, { ...vars, duration: 0.6, ease: "expo.out", overwrite: true });
  };
  const placePillRef = useRef(placePill);
  useEffect(() => {
    placePillRef.current = placePill;
  });

  // Animate on section change (snap the very first time).
  useGSAP(
    () => {
      activeRef.current = active;
      placePillRef.current(pillPlaced.current);
      pillPlaced.current = true;
    },
    { dependencies: [active], scope: headerRef }
  );

  // Re-snap when the nav changes size (fonts loading, viewport resize).
  useEffect(() => {
    const list = navList.current;
    if (!list) return;
    const observer = new ResizeObserver(() => placePillRef.current(false));
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  // Full-screen menu timeline: built once, then played / reversed.
  useGSAP(
    () => {
      const menu = menuRef.current;
      if (!menu) return;
      const mm = gsap.matchMedia();
      const build = (reduced: boolean) => {
        const links = menu.querySelectorAll("[data-menu-item]");
        const tl = gsap.timeline({ paused: true });
        tl.set(menu, { autoAlpha: 1 });
        if (reduced) {
          tl.from(menu, { opacity: 0, duration: 0.15, ease: "none" });
        } else {
          tl.fromTo(
            menu,
            { clipPath: "circle(0% at calc(100% - 2.75rem) 2.75rem)" },
            { clipPath: "circle(150% at calc(100% - 2.75rem) 2.75rem)", duration: 0.9, ease: "expo.inOut" }
          ).from(links, { yPercent: 110, duration: 0.9, stagger: 0.05 }, "-=0.45");
        }
        menuTl.current = tl;
      };
      mm.add(MOTION_OK, () => build(false));
      mm.add(REDUCED, () => build(true));
    },
    { scope: headerRef }
  );

  // Plays / reverses the timeline built in the GSAP context above, so no new
  // tweens are created here and contextSafe() isn't needed.
  const setMenu = useCallback((next: boolean) => {
    setOpen(next);
    const tl = menuTl.current;
    if (!tl) return;
    if (next) {
      tl.timeScale(1).play();
      requestAnimationFrame(() =>
        menuRef.current?.querySelector<HTMLElement>("[data-menu-item]")?.focus()
      );
    } else {
      tl.timeScale(1.5).reverse();
    }
  }, []);

  const closeMenu = useCallback(
    (restoreFocus = true) => {
      setMenu(false);
      if (restoreFocus) toggleRef.current?.focus();
    },
    [setMenu]
  );

  // Lock page scroll while the menu is open.
  useEffect(() => {
    const html = document.documentElement;
    html.style.overflow = open ? "hidden" : "";
    // Pause Lenis smooth scrolling behind the open menu.
    if (open) getLenis()?.stop();
    else getLenis()?.start();
    return () => {
      html.style.overflow = "";
      getLenis()?.start();
    };
  }, [open]);

  // Close on Escape and when the viewport grows past the mobile breakpoint.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    const onResize = () => desktop.matches && closeMenu(false);
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [open, closeMenu]);

  // Keep keyboard focus inside the toggle + menu while open.
  const trapFocus = (e: ReactKeyboardEvent<HTMLElement>) => {
    if (!open || e.key !== "Tab" || !menuRef.current) return;
    const focusables = [
      toggleRef.current,
      ...menuRef.current.querySelectorAll<HTMLElement>("a[href]"),
    ].filter(Boolean) as HTMLElement[];
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  // Menu links: unlock scroll first, then move to the section.
  // On a project page the section isn't here: close the menu and let the
  // link navigate to /#id on the home page.
  const onMenuLink = (e: ReactMouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    closeMenu(false);
    // With Lenis on, the global link handler (SmoothScroll) already glides there.
    if (!target || getLenis()) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
  };

  const chip =
    "border border-on-base/10 bg-base/75 text-on-base shadow-[0_10px_30px_-12px_rgb(0_0_0/0.35)] backdrop-blur-xl transition-colors duration-500";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50" onKeyDown={trapFocus} ref={headerRef}>
      <div className="relative z-10 mx-auto flex max-w-[110rem] items-center justify-between px-4 pt-4 sm:px-6 sm:pt-5">
        <Link
          aria-label={`${site.name}, back to top`}
          className={cn("pointer-events-auto relative grid size-12 place-items-center rounded-full", chip)}
          data-header-item
          data-intro
          href="/#top"
        >
          <svg aria-hidden="true" className="absolute inset-0 -rotate-90" viewBox="0 0 48 48">
            <circle
              cx="24"
              cy="24"
              fill="none"
              r={RING_R}
              stroke="color-mix(in oklab, var(--on-base) 10%, transparent)"
              strokeWidth="1.5"
            />
            <circle
              cx="24"
              cy="24"
              fill="none"
              r={RING_R}
              ref={ringRef}
              stroke="var(--brand)"
              strokeDasharray={RING_C}
              strokeDashoffset={RING_C}
              strokeLinecap="round"
              strokeWidth="1.5"
            />
          </svg>
          <span className="font-semibold text-[13px] tracking-tight">{initials}</span>
        </Link>

        <nav aria-label="Primary" className="hidden md:block" data-header-item data-intro>
          <ul
            className={cn("pointer-events-auto relative flex items-center gap-0.5 rounded-full p-1", chip)}
            ref={navList}
          >
            {/* One pill that glides between items (see the indicator effect). */}
            <li aria-hidden="true" className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-on-base opacity-0" ref={navPill} />
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <li className="relative" data-nav-id={item.id} key={item.id}>
                  <Link
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "block rounded-full px-4 py-3 text-[13px] transition-colors duration-500",
                      // `text-base` would also be Tailwind's 16px font size,
                      // so name the colour explicitly.
                      isActive ? "text-(color:--color-base)" : "text-on-base/70 hover:text-on-base"
                    )}
                    href={`/#${item.id}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="pointer-events-auto flex items-center gap-2" data-header-item data-intro>
          <Link
            className="group hidden h-12 items-center gap-2 rounded-full bg-brand pr-2 pl-5 font-medium text-[14px] text-on-brand transition-colors duration-500 hover:bg-brand-deep md:inline-flex"
            href="/#contact"
          >
            Let&apos;s talk
            <span className="grid size-8 place-items-center rounded-full bg-on-brand text-brand transition-[rotate] duration-500 ease-out-expo group-hover:rotate-45">
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </span>
          </Link>
          <button
            aria-controls="site-menu"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className={cn("relative z-10 grid size-12 place-items-center rounded-full md:hidden", chip)}
            onClick={() => (open ? closeMenu() : setMenu(true))}
            ref={toggleRef}
            type="button"
          >
            <span aria-hidden="true" className="relative block h-3 w-5">
              <span
                className={cn(
                  "absolute left-0 block h-[1.5px] w-full bg-current transition-transform duration-500 ease-out-expo",
                  open ? "top-1/2 rotate-45" : "top-0"
                )}
              />
              <span
                className={cn(
                  "absolute left-0 block h-[1.5px] w-full bg-current transition-transform duration-500 ease-out-expo",
                  open ? "top-1/2 -rotate-45" : "top-full"
                )}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        aria-label="Site menu"
        aria-modal="true"
        className="pointer-events-auto invisible fixed inset-0 overflow-y-auto bg-base text-on-base md:hidden"
        data-lenis-prevent
        id="site-menu"
        ref={menuRef}
        role="dialog"
      >
        <nav aria-label="Mobile" className="flex min-h-full flex-col px-6 pt-28 pb-10">
          <ul className="flex flex-col gap-1">
            {navItems.map((item, i) => (
              <li className="overflow-hidden" key={item.id}>
                <Link
                  className="flex items-start gap-3 py-1 font-semibold text-[clamp(2.25rem,13vw,3.25rem)] leading-[1.05] tracking-[-0.04em]"
                  data-menu-item
                  href={`/#${item.id}`}
                  onClick={(e) => onMenuLink(e, item.id)}
                  tabIndex={open ? 0 : -1}
                >
                  {item.label}
                  <sup className="mt-3 font-medium text-[12px] text-brand tracking-normal">0{i + 1}</sup>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto overflow-hidden pt-12">
            <a
              className="block font-light text-[clamp(1.125rem,5.5vw,1.5rem)] text-brand tracking-tight"
              data-menu-item
              href={`mailto:${site.email}`}
              tabIndex={open ? 0 : -1}
            >
              {site.email}
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
