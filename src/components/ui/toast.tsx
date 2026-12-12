import type { ReactNode } from "react";
import { CircleCheck, CircleAlert, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

const icons = { success: CircleCheck, error: CircleAlert, info: Info } as const;

export function Toast({
  title,
  description,
  variant = "info",
  onDismiss,
}: {
  title: string;
  description?: string;
  variant?: keyof typeof icons;
  onDismiss?: () => void;
}) {
  const Icon = icons[variant];
  return (
    <div
      role="status"
      className="flex w-full max-w-sm items-start gap-3 rounded-lg border bg-white p-4 shadow-md"
    >
      <Icon
        aria-hidden="true"
        className={cn(
          "mt-0.5 size-5 shrink-0",
          variant === "success" && "text-success",
          variant === "error" && "text-danger",
          variant === "info" && "text-violet-deep",
        )}
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">{title}</p>
        {description && <p className="mt-1 text-sm leading-5 text-muted">{description}</p>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-sm p-1 text-muted transition-colors hover:bg-canvas hover:text-ink"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      )}
    </div>
  );
}

export function ToastViewport({ children }: { children: ReactNode }) {
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2 sm:left-auto sm:w-96">
      <div className="pointer-events-auto flex w-full flex-col items-end gap-2">{children}</div>
    </div>
  );
}
