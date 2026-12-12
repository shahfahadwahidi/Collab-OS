import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function DropdownMenu({
  label,
  children,
  align = "right",
}: {
  label: string;
  children: ReactNode;
  align?: "left" | "right";
}) {
  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md border bg-white px-3 py-2 text-sm font-medium text-ink shadow-xs transition-colors duration-fast hover:bg-canvas focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown
          aria-hidden="true"
          className="size-4 text-muted transition-transform duration-fast group-open:rotate-180"
        />
      </summary>
      <div
        className={cn(
          "absolute top-[calc(100%+0.5rem)] z-30 min-w-48 rounded-lg border bg-white p-1.5 shadow-md",
          align === "right" ? "right-0" : "left-0",
        )}
      >
        {children}
      </div>
    </details>
  );
}

export function DropdownMenuItem({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center rounded-md px-3 py-2 text-left text-sm text-muted transition-colors duration-fast hover:bg-canvas hover:text-ink focus-visible:bg-canvas focus-visible:text-ink",
        className,
      )}
      {...props}
    />
  );
}

export function DropdownMenuLabel({ children }: { children: ReactNode }) {
  return <p className="px-3 pb-1.5 pt-2 text-xs font-medium text-muted">{children}</p>;
}
