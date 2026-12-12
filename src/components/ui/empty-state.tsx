import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Inbox,
  className,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: typeof Inbox;
  className?: string;
}) {
  return (
    <div
      className={cn("rounded-lg border border-dashed bg-white px-6 py-12 text-center", className)}
    >
      <span className="mx-auto grid size-10 place-items-center rounded-md bg-violet-soft text-violet-deep">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <h2 className="mt-4 text-sm font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
