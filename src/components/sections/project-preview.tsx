import type { PreviewKind } from "@/content/projects";
import { cn } from "@/lib/utils";

/**
 * Generated, illustrative preview artwork for each project, built from markup
 * (the real systems are internal, so there are no screenshots to show). Each
 * preview has a base layer and a detail layer that slides in on hover (see
 * ProjectCard). The data shown is illustrative, not real client data.
 */

const mono = "font-mono text-[10px] sm:text-[11px] leading-relaxed";
const key = "text-[#ffa266]";

function Window({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-white/15 bg-ink/95 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.9)]",
        className
      )}
    >
      <div className="flex items-center gap-2 border-white/10 border-b px-3 py-2">
        <span className="size-1.5 rounded-full bg-white/15" />
        <span className="size-1.5 rounded-full bg-white/15" />
        <span className={cn(mono, "ml-1 text-white/40")}>{title}</span>
      </div>
      {children}
    </div>
  );
}

/** PA Spend Cube: the service map on Azure Containers + a supplier match. */
function SpendCubePreview() {
  const services = [
    ["classification", "pipeline"],
    ["enrichment", "google cse"],
    ["mdm-service", "jpa specs"],
    ["auth", "azure ad"],
    ["files", "blob storage"],
    ["postgresql", "schemas"],
  ];
  return (
    <>
      <div className="absolute inset-[8%] grid grid-cols-3 gap-2.5 sm:gap-3" data-layer="base">
        <div className="col-span-3 flex items-center justify-between rounded-lg border border-brand/70 bg-ink/90 px-3 py-2.5">
          <span className={cn(mono, "text-white")}>api-gateway</span>
          <span className={cn(mono, "text-white/40")}>azure containers</span>
        </div>
        {services.map(([name, meta]) => (
          <div
            className="flex flex-col justify-between rounded-lg border border-white/15 bg-ink/90 p-2.5 sm:p-3"
            key={name}
          >
            <span className={cn(mono, "text-white")}>{name}</span>
            <span className={cn(mono, "mt-2 flex items-center gap-1.5 text-white/40")}>
              <span className="size-1.5 rounded-full bg-brand" />
              {meta}
            </span>
          </div>
        ))}
      </div>
      <div className="absolute right-[6%] bottom-[7%] w-[58%]" data-layer="detail">
        <Window title="supplier-match.json">
          <pre className={cn(mono, "overflow-hidden p-3 text-white/65")}>
            {"{\n  "}
            <span className={key}>&quot;input&quot;</span>
            {': "Acme Indstries",\n  '}
            <span className={key}>&quot;match&quot;</span>
            {': "ACME Industries Ltd",\n  '}
            <span className={key}>&quot;score&quot;</span>
            {": "}
            <span className="text-white">0.94</span>
            {"\n}"}
          </pre>
        </Window>
      </div>
    </>
  );
}

/** Digital Invoice: gateway log with scheduler, transform and resumed retry. */
function MiddlewarePreview() {
  const log: [string, string, string, string][] = [
    ["09:00", "scheduler", "fetch accruals", "200"],
    ["09:00", "transform", "map to target format", "ok"],
    ["09:01", "POST", "/invoices", "503"],
    ["09:01", "retry", "resume from #128", "200"],
    ["09:01", "notify", "target system", "sent"],
  ];
  return (
    <>
      <div className="absolute inset-x-[7%] top-[10%]" data-layer="base">
        <Window title="invoice-gateway">
          <div className={cn(mono, "flex items-center gap-2 border-white/10 border-b px-3 py-2 text-white/50")}>
            <span className="rounded border border-white/15 px-1.5">source</span>
            <span className="text-brand">→</span>
            <span className="rounded border border-brand/70 px-1.5 text-white">gateway</span>
            <span className="text-brand">→</span>
            <span className="rounded border border-white/15 px-1.5">target</span>
          </div>
          <ul className={cn(mono, "space-y-1 p-3 text-white/65")}>
            {log.map(([time, op, what, status]) => (
              <li className="flex gap-3" key={time + op}>
                <span className="text-white/35">{time}</span>
                <span className={cn("w-16 shrink-0 sm:w-20", key)}>{op}</span>
                <span className="flex-1 truncate">{what}</span>
                <span className={status === "503" ? "text-brand" : "text-white"}>{status}</span>
              </li>
            ))}
          </ul>
        </Window>
      </div>
      <div className="absolute bottom-[7%] left-[7%] w-[60%]" data-layer="detail">
        <Window title="db.changelog-master.yaml">
          <pre className={cn(mono, "overflow-hidden p-3 text-white/65")}>
            <span className={key}>databaseChangeLog</span>
            {":\n  - "}
            <span className={key}>changeSet</span>
            {":\n      id: "}
            <span className="text-white">migrate-from-cassandra</span>
            {"\n      changes: [createTable, loadData]"}
          </pre>
        </Window>
      </div>
    </>
  );
}

export function ProjectPreview({ kind }: { kind: PreviewKind }) {
  switch (kind) {
    case "spendcube":
      return <SpendCubePreview />;
    case "middleware":
      return <MiddlewarePreview />;
  }
}
