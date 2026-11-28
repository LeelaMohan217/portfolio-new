"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { gsap, REDUCED, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/lenis";

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so Lenis, GSAP tweens and
 * ScrollTrigger share one animation loop (the setup from the Lenis docs).
 *
 * Also routes every same-page "#section" link (plain <a>, Next <Link>, the
 * hero buttons…) through Lenis so jumps glide instead of snapping.
 *
 * Skipped entirely with prefers-reduced-motion: the page keeps native
 * scrolling and links jump instantly.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia(REDUCED).matches) return;

    const lenis = new Lenis({ autoRaf: false, lerp: 0.1, smoothWheel: true });
    setLenis(lenis);

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Capture phase so this runs before Next <Link> handlers; preventing the
    // default makes <Link> skip its own (instant) hash navigation.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank") return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash) return;
      const target = url.hash === "#top" ? 0 : document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (target === null) return;
      e.preventDefault();
      // A link in the open mobile menu: Lenis is paused there. Resume it first,
      // otherwise resuming later (when the menu closes) cancels this scroll.
      if (lenis.isStopped) lenis.start();
      // Lenis honours the CSS scroll-padding-top (6rem in globals.css), which
      // keeps the section clear of the fixed header — no extra offset needed.
      lenis.scrollTo(target, { force: true });
      history.pushState(null, "", url.hash);
    };
    document.addEventListener("click", onClick, true);

    return () => {
      document.removeEventListener("click", onClick, true);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
