"use client";

import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

/**
 * The site's one animation library. Client components import gsap and
 * useGSAP from here, so the hook is registered before any of them runs.
 * Plugins (ScrollTrigger, Flip) are registered by the component that uses
 * them, so a page only downloads the plugins it needs.
 *
 * Registration is skipped on the server: GSAP only runs after hydration.
 */
if (typeof window !== "undefined") gsap.registerPlugin(useGSAP);

/** The site's easing (cubic-bezier(0.22, 1, 0.36, 1), --ease-out-soft in globals.css). */
export const EASE_OUT = "power4.out";

/**
 * Runs `setup` once with whether motion is allowed, and again if the
 * visitor changes the setting; gsap.matchMedia reverts what the previous
 * run created. Created inside useGSAP, it is reverted with the component.
 */
export function withMotionPreference(setup: (motionOK: boolean) => void | (() => void)) {
  const mm = gsap.matchMedia();
  mm.add(
    { motionOK: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
    (ctx) => setup(Boolean(ctx.conditions?.motionOK)),
  );
  return mm;
}

export { gsap, useGSAP };
