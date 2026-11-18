"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Collapse } from "./Collapse";
import { cn } from "@/lib/utils";

/** FAQ list: one answer open at a time (the first, to start). */
export function Accordion({
  items,
}: {
  items: { q: string; a: string }[];
}) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="divide-y divide-line overflow-hidden rounded-[var(--radius-lg)] border border-line bg-white">
      {items.map((item, i) => {
        const isOpen = open === i;
        const panelId = `faq-panel-${i}`;
        return (
          <div key={item.q}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-ivory"
              >
                <span className="font-display text-lg text-navy">{item.q}</span>
                <Plus
                  aria-hidden="true"
                  className={cn(
                    "h-5 w-5 shrink-0 text-emerald transition-transform duration-300",
                    isOpen && "rotate-45",
                  )}
                />
              </button>
            </h3>
            <Collapse id={panelId} open={isOpen}>
              <p className="px-6 pb-6 text-pretty leading-relaxed text-muted">{item.a}</p>
            </Collapse>
          </div>
        );
      })}
    </div>
  );
}
