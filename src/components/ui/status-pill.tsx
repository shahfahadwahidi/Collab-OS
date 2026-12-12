import { cn } from "@/lib/utils";

export function StatusPill({ status }: { status: string }) {
  const tone = status.toLowerCase().replaceAll(" ", "-");
  const styles: Record<string, string> = {
    active: "bg-success-soft text-success",
    "in-review": "bg-warning-soft text-warning",
    draft: "bg-canvas text-muted",
    pending: "bg-warning-soft text-warning",
    approved: "bg-success-soft text-success",
    invited: "bg-violet-soft text-violet-deep",
    rejected: "bg-danger-soft text-danger",
    declined: "bg-danger-soft text-danger",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium leading-4",
        styles[tone] ?? "bg-canvas text-muted",
      )}
    >
      {status}
    </span>
  );
}
