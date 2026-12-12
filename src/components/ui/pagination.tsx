import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({
  previousHref,
  nextHref,
  page,
  hasPrevious = Boolean(previousHref),
  hasNext = Boolean(nextHref),
}: {
  previousHref?: string;
  nextHref?: string;
  page: number;
  hasPrevious?: boolean;
  hasNext?: boolean;
}) {
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-4 text-sm">
      {previousHref ? (
        <Link
          href={previousHref}
          aria-disabled={!hasPrevious}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md border bg-white px-3 py-2 font-medium text-ink transition-colors duration-fast hover:bg-canvas",
            !hasPrevious && "pointer-events-none opacity-40",
          )}
        >
          <ChevronLeft aria-hidden="true" className="size-4" /> Previous
        </Link>
      ) : (
        <span />
      )}
      <span className="text-muted">Page {page}</span>
      {nextHref ? (
        <Link
          href={nextHref}
          aria-disabled={!hasNext}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md border bg-white px-3 py-2 font-medium text-ink transition-colors duration-fast hover:bg-canvas",
            !hasNext && "pointer-events-none opacity-40",
          )}
        >
          Next <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
