"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Wraps each page in <main>. Pages are shown at full strength straight away:
 * no fade that leaves the page blank while JavaScript loads or an animation
 * runs. On a route change the window starts at the top, unless the link
 * points at a section (#enquiry etc.), which the browser scrolls to.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (window.location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return (
    <main id="main" tabIndex={-1} className="flex-1">
      {children}
    </main>
  );
}
