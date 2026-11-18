import { useSyncExternalStore } from "react";

/**
 * Hydration-safe media query. The server snapshot is `false`, so the
 * first client render matches the server HTML; the real value applies
 * straight after hydration and follows changes.
 * (motion's useReducedMotion reads the real value on the first render,
 * which made the reduced-motion home page fail hydration.)
 */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
