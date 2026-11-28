import { ArrowUp } from "lucide-react";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

/** Full-width footer band, shared by the home page and project pages. */
export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer className={cn("border-on-base/10 border-t bg-ink text-paper", className)}>
      <div className="mx-auto flex max-w-[110rem] flex-col gap-4 px-5 py-8 text-[13px] text-paper/60 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          © {site.name}, {site.role}
        </p>
        <p>Built with Next.js, GSAP and Kokonut UI</p>
        <a
          className="group inline-flex items-center gap-2 self-start text-paper transition-colors hover:text-brand sm:self-auto"
          href="#top"
        >
          Back to top
          <span className="grid size-11 place-items-center rounded-full bg-paper/10 transition-[translate,background-color,color] duration-500 ease-out-expo group-hover:-translate-y-1 group-hover:bg-brand group-hover:text-on-brand">
            <ArrowUp aria-hidden="true" className="size-4" />
          </span>
        </a>
      </div>
    </footer>
  );
}
