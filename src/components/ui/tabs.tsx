"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export function Tabs({ items, defaultValue }: { items: TabItem[]; defaultValue?: string }) {
  const id = useId();
  const [active, setActive] = useState(defaultValue ?? items[0]?.id);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeItem = items.find((item) => item.id === active) ?? items[0];
  if (!activeItem) return null;

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (event.key === "Home") {
      event.preventDefault();
      tabRefs.current[0]?.focus();
      setActive(items[0].id);
    } else if (event.key === "End") {
      event.preventDefault();
      tabRefs.current[items.length - 1]?.focus();
      setActive(items[items.length - 1].id);
    } else if (direction) {
      event.preventDefault();
      const next = (index + direction + items.length) % items.length;
      tabRefs.current[next]?.focus();
      setActive(items[next].id);
    }
  }

  return (
    <div>
      <div role="tablist" aria-label="Sections" className="flex gap-1 overflow-x-auto border-b">
        {items.map((item, index) => (
          <button
            key={item.id}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            id={`${id}-${item.id}-tab`}
            type="button"
            role="tab"
            aria-selected={active === item.id}
            tabIndex={active === item.id ? 0 : -1}
            aria-controls={`${id}-${item.id}-panel`}
            onClick={() => setActive(item.id)}
            onKeyDown={(event) => moveFocus(event, index)}
            className={cn(
              "relative whitespace-nowrap px-3 py-3 text-sm font-medium text-muted transition-colors duration-fast hover:text-ink",
              active === item.id &&
                "text-violet-deep after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-violet",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        id={`${id}-${activeItem.id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${activeItem.id}-tab`}
        className="pt-6"
      >
        {activeItem.content}
      </div>
    </div>
  );
}
