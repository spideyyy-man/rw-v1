"use client";

import { useEffect, useRef } from "react";
import { school } from "@/data/school";

/**
 * Google Maps embed via the keyless `output=embed` endpoint.
 *
 * Keyboard: when Tab moves into the map, Chrome neither scrolls the frame
 * into view (on phones it was left mostly under the action bar: WCAG
 * 2.4.11) nor matches :focus on it, and no focus event reaches the frame
 * element: only the window's blur fires. So on window blur, if the map is
 * now the active element, it scrolls itself clear of the fixed bars and
 * draws the focus ring; the ring goes when focus returns to the page.
 */
export function MapEmbed({ className }: { className?: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const src = `https://maps.google.com/maps?q=${encodeURIComponent(
    school.contact.mapQuery,
  )}&output=embed`;

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const ring = (on: boolean) => {
      frame.style.outline = on ? "3px solid var(--focus)" : "";
      frame.style.outlineOffset = on ? "3px" : "";
    };
    const onWindowBlur = () => {
      window.setTimeout(() => {
        if (document.activeElement !== frame) return;
        ring(true);
        const r = frame.getBoundingClientRect();
        const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64;
        const bar = window.innerWidth < 1024 ? 64 : 0;
        if (r.top < header || r.bottom > window.innerHeight - bar) {
          frame.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior });
        }
      }, 0);
    };
    const onWindowFocus = () => ring(false);
    window.addEventListener("blur", onWindowBlur);
    window.addEventListener("focus", onWindowFocus);
    return () => {
      window.removeEventListener("blur", onWindowBlur);
      window.removeEventListener("focus", onWindowFocus);
    };
  }, []);

  return (
    <div className={className}>
      <iframe
        ref={ref}
        title={`Map to ${school.name}`}
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="h-full min-h-[18rem] w-full rounded-[var(--radius-lg)] border border-line"
        allowFullScreen
      />
    </div>
  );
}
