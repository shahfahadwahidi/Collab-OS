import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/ui/status-pill";

export function DashboardMetric({
  icon: Icon,
  label,
  value,
  note,
  tone = "neutral",
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  note: string;
  tone?: "neutral" | "accent";
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-line bg-white p-5 shadow-panel",
        tone === "accent" && "border-violet/20 bg-violet-soft/40",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{label}</p>
        <Icon className="size-4 text-violet" />
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-ink">{value}</p>
      <p className="mt-2 text-xs leading-5 text-muted">{note}</p>
    </div>
  );
}
export function DashboardPanel({
  title,
  description,
  href,
  hrefLabel = "View all",
  children,
  className,
}: {
  title: string;
  description?: string;
  href?: string;
  hrefLabel?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border border-line bg-white shadow-panel", className)}>
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
        <div>
          <h2 className="font-semibold text-ink">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        {href && (
          <Link
            href={href}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-violet-deep hover:text-ink"
          >
            {hrefLabel}
            <ArrowUpRight className="size-4" />
          </Link>
        )}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}
export function EmptyDashboardState({
  title,
  description,
  href,
  action,
}: {
  title: string;
  description: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="grid min-h-36 place-items-center rounded-lg border border-dashed border-line bg-canvas/60 p-6 text-center">
      <div>
        <Inbox className="mx-auto size-5 text-muted" />
        <p className="mt-3 text-sm font-medium text-ink">{title}</p>
        <p className="mt-1 max-w-sm text-xs leading-5 text-muted">{description}</p>
        {href && action && (
          <Link
            href={href}
            className="mt-4 inline-flex rounded-md bg-ink px-3 py-2 text-xs font-medium text-white hover:bg-ink/90"
          >
            {action}
          </Link>
        )}
      </div>
    </div>
  );
}
export function StatusRow({
  title,
  detail,
  status,
  href,
}: {
  title: string;
  detail: string;
  status?: string;
  href?: string;
}) {
  const content = (
    <div className="flex items-center gap-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{title}</p>
        <p className="mt-1 truncate text-xs text-muted">{detail}</p>
      </div>
      {status && <StatusPill status={status} />}
    </div>
  );
  return href ? (
    <Link href={href} className="block border-b border-line last:border-0 hover:bg-canvas/70">
      {content}
    </Link>
  ) : (
    <div className="border-b border-line last:border-0">{content}</div>
  );
}
export function DataBars({
  items,
  empty = "No persisted records to chart yet.",
}: {
  items: { label: string; value: number; display?: string }[];
  empty?: string;
}) {
  const max = Math.max(...items.map((item) => item.value), 0);
  if (!items.length || max === 0) return <p className="text-sm text-muted">{empty}</p>;
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.label}>
          <div className="mb-2 flex justify-between text-xs">
            <span className="text-muted">{item.label}</span>
            <span className="font-medium text-ink">{item.display ?? item.value}</span>
          </div>
          <div className="h-2 rounded-full bg-canvas">
            <div
              className="h-full rounded-full bg-violet"
              style={{ width: `${Math.max((item.value / max) * 100, 4)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
