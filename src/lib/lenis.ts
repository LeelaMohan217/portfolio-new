"use client";

import type Lenis from "lenis";

/**
 * The single Lenis instance (created by <SmoothScroll /> in the root layout).
 * `null` when smooth scrolling is off, e.g. with prefers-reduced-motion,
 * in which case callers fall back to native scrolling.
 */
let instance: Lenis | null = null;

export const getLenis = () => instance;
export const setLenis = (lenis: Lenis | null) => {
  instance = lenis;
};
