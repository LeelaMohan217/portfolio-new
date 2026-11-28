import { cn } from "@/lib/utils";

/**
 * Wraps an accent word with a hand-drawn orange swoosh underneath. The path
 * is drawn on by DrawSVG when the heading scrolls in (see the `[data-draw]`
 * handling in use-section-reveal); without JS or with reduced motion it is
 * simply shown.
 */
export function Scribble({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("relative inline-block", className)}>
      {children}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[0.14em] left-[-2%] h-[0.22em] w-[104%] overflow-visible text-brand"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 200 20"
      >
        <path
          d="M3 13 C 32 5, 58 17, 92 10 S 150 3, 172 9 S 192 15, 197 7"
          data-draw
          stroke="currentColor"
          strokeLinecap="round"
          // Thickness follows the heading's font size (em), not the viewBox.
          style={{ strokeWidth: "max(2.5px, 0.045em)" }}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}
