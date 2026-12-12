"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = { label: string; href: string; icon: LucideIcon };
export function WorkspaceNav({
  items,
  mobile = false,
}: {
  items: readonly NavItem[];
  mobile?: boolean;
}) {
  const pathname = usePathname();
  return (
    <nav
      className={cn(mobile ? "flex gap-1 overflow-x-auto" : "mt-8 space-y-1")}
      aria-label="Workspace navigation"
    >
      {items.map(({ label, href, icon: Icon }) => {
        const active =
          pathname === href || (href !== items[0].href && pathname.startsWith(`${href}/`));
        return (
          <Link
            href={href}
            key={label}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
              mobile && "whitespace-nowrap px-3 py-2",
              active
                ? "bg-violet-soft font-medium text-violet-deep"
                : "text-muted hover:bg-canvas hover:text-ink",
            )}
          >
            <Icon aria-hidden="true" className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
