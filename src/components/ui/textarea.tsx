import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, invalid, ...props }, ref) => (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        "min-h-28 w-full resize-y rounded-md border bg-white px-3.5 py-3 text-sm text-ink shadow-xs transition-[border-color,box-shadow] duration-fast placeholder:text-muted/70 focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/15 disabled:cursor-not-allowed disabled:bg-canvas disabled:opacity-60",
        invalid && "border-danger focus:border-danger focus:ring-danger/15",
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
