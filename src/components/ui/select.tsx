import { forwardRef, type SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <span className="relative block">
      <select
        ref={ref}
        className={cn(
          "h-11 w-full appearance-none rounded-md border bg-white px-3.5 pr-10 text-sm text-ink shadow-xs transition-[border-color,box-shadow] duration-fast focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/15 disabled:cursor-not-allowed disabled:bg-canvas disabled:opacity-60",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted"
      />
    </span>
  ),
);
Select.displayName = "Select";
