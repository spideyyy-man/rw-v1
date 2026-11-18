import { cn } from "@/lib/utils";

/**
 * Opens and closes a disclosure panel (FAQ answers, menu sub-links) in CSS:
 * the grid row grows from 0fr to 1fr (.collapse-rows in globals.css).
 * The panel is always in the page, so `aria-controls` always points at it;
 * closed, it is visibility:hidden, so it leaves the tab order and is not
 * read out. Reduced motion: it opens and closes at once.
 */
export function Collapse({
  id,
  open,
  className,
  children,
}: {
  id: string;
  open: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div id={id} className={cn("collapse-rows", className)} data-open={open ? "" : undefined}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
