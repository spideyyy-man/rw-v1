import Link from "next/link";
import type { Route } from "next";
import { ChevronRight } from "lucide-react";

/** Breadcrumb trail. Links are 44px tall so they are easy to tap (2.5.8). */
export function Breadcrumbs({
  items,
  tone = "light",
}: {
  items: { label: string; href?: Route }[];
  tone?: "light" | "dark";
}) {
  const color = tone === "light" ? "text-on-dark-soft" : "text-muted";
  const linkHover =
    tone === "light" ? "hover:text-white" : "hover:text-navy";

  return (
    <nav aria-label="Breadcrumb" className={`text-sm ${color}`}>
      <ol className="flex flex-wrap items-center gap-x-1.5">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-1.5">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className={`inline-flex min-h-11 min-w-11 items-center underline-offset-4 transition-colors hover:underline ${linkHover}`}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className={last ? "inline-flex min-h-11 items-center font-medium" : ""}
                >
                  {item.label}
                </span>
              )}
              {!last && <ChevronRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
