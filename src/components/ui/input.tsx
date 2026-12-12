import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid, ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        "h-11 w-full rounded-md border bg-white px-3.5 text-sm text-ink shadow-xs transition-[border-color,box-shadow] duration-fast placeholder:text-muted/70 focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/15 disabled:cursor-not-allowed disabled:bg-canvas disabled:opacity-60",
        invalid && "border-danger focus:border-danger focus:ring-danger/15",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
