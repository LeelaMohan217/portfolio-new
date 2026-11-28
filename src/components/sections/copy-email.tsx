"use client";

import { Check, Copy, TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap, REDUCED, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type State = "idle" | "copied" | "error";

/** Fallback for contexts where the async Clipboard API is blocked. */
function legacyCopy(text: string) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.append(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

/**
 * Small icon button next to the email address that copies it. On copy, a
 * short GSAP moment plays right at the icon: the check pops in with a spin,
 * an orange ring pulses out once, and a "Copied!" tag floats up and fades.
 * Reduced motion: the tag simply appears and disappears.
 */
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const root = useRef<HTMLSpanElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  useEffect(() => () => clearTimeout(timer.current), []);

  // Tweens are created on click (after the hook ran), so they're wrapped in
  // contextSafe() to be recorded in, and reverted with, the GSAP context.
  const celebrate = (ok: boolean) =>
    contextSafe(() => {
      const q = gsap.utils.selector(root);
      const tag = q("[data-copy-tag]");
      if (window.matchMedia(REDUCED).matches) {
        gsap.set(tag, { autoAlpha: 1, y: 0 });
        gsap.set(tag, { autoAlpha: 0, delay: 1.6 });
        return;
      }
      const tl = gsap.timeline();
      tl.fromTo(
        q("[data-copy-icon]"),
        { scale: 0.3, rotate: -120 },
        { scale: 1, rotate: 0, duration: 0.6, ease: "back.out(3)" }
      )
        .fromTo(
          tag,
          { autoAlpha: 0, y: 10, scale: 0.85 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(2.2)" },
          0.05
        )
        .to(tag, { autoAlpha: 0, y: -10, duration: 0.4, ease: "power2.in" }, 1.5);
      if (ok) {
        tl.fromTo(
          q("[data-copy-ring]"),
          { scale: 0.6, autoAlpha: 0.7 },
          { scale: 1.9, autoAlpha: 0, duration: 0.8, ease: "expo.out" },
          0
        );
      }
    })();

  const copy = async () => {
    clearTimeout(timer.current);
    let ok = true;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      ok = legacyCopy(email);
    }
    setState(ok ? "copied" : "error");
    celebrate(ok);
    // Reset after the tag has finished fading (~1.9s), so its text never
    // disappears while it's still visible.
    timer.current = setTimeout(() => setState("idle"), 2400);
  };

  const label = state === "copied" ? "Copied" : state === "error" ? "Copy failed" : "Copy email";
  const Icon = state === "copied" ? Check : state === "error" ? TriangleAlert : Copy;

  return (
    <span className="relative inline-flex shrink-0" ref={root}>
      {/* Ring that pulses out once on a successful copy. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full border-2 border-brand opacity-0"
        data-copy-ring
      />
      <button
        aria-label={label}
        className={cn(
          "relative grid size-10 place-items-center rounded-full transition-colors duration-300 md:size-12",
          state === "copied" ? "bg-brand text-on-brand" : "text-on-base/60 hover:bg-on-base/8 hover:text-brand"
        )}
        onClick={copy}
        title={label}
        type="button"
      >
        <span className="grid place-items-center" data-copy-icon>
          <Icon aria-hidden="true" className="size-[18px] md:size-5" />
        </span>
      </button>

      {/* Floating confirmation tag, also announced to screen readers. */}
      <span
        aria-live="polite"
        className="pointer-events-none invisible absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-3 py-1 font-medium text-[12px] text-on-brand opacity-0"
        data-copy-tag
        role="status"
      >
        {state === "error" ? "Select the address to copy" : state === "copied" ? "Copied!" : ""}
      </span>
    </span>
  );
}
