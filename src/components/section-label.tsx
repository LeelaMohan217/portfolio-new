import { cn } from "@/lib/utils";

/** Small pill that names a section. `tone` matches the section background. */
export function SectionLabel({
  children,
  tone = "base",
  className,
}: {
  children: React.ReactNode;
  tone?: "base" | "contrast" | "brand";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-medium text-[12px] tracking-tight",
        tone === "base" && "border-on-base/12 text-on-base/70",
        tone === "contrast" && "border-on-contrast/12 text-on-contrast/70",
        tone === "brand" && "border-on-brand/25 text-on-brand/80",
        className
      )}
      data-reveal
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 rounded-full", tone === "brand" ? "bg-on-brand" : "bg-brand")}
      />
      {children}
    </span>
  );
}
