"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

type Direction = "up" | "down" | "left" | "right" | "none";
type Tag = "div" | "section" | "li" | "span" | "article";

const offset: Record<Direction, { x: string; y: string }> = {
  up: { x: "0px", y: "18px" },
  down: { x: "0px", y: "-18px" },
  left: { x: "22px", y: "0px" },
  right: { x: "-22px", y: "0px" },
  none: { x: "0px", y: "0px" },
};

/**
 * Marks an element "pending" only when it starts BELOW the first screen,
 * then "done" as it arrives. The CSS in globals.css turns that into a short
 * transform-only settle. Text is never transparent: it is server-rendered at
 * full strength, readable with JavaScript off, before hydration, and under
 * reduced motion (where nothing moves at all).
 */
function useSettle<T extends HTMLElement>(attr: "data-settle" | "data-settle-group") {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Already on screen (or above it) when the page wakes up: leave it alone.
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    el.setAttribute(attr, "pending");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.setAttribute(attr, "done");
          io.disconnect();
        }
      },
      // Start a little before it enters, so it has settled by the time it is read.
      { rootMargin: "0px 0px 10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [attr]);
  return ref;
}

/** Viewport-triggered settle for one block. */
export function Reveal({
  children,
  direction = "up",
  delay = 0,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  direction?: Direction;
  delay?: number;
  className?: string;
  as?: Tag;
}) {
  const ref = useSettle<HTMLElement>("data-settle");
  const Component = as as React.ElementType;
  const style = {
    "--settle-x": offset[direction].x,
    "--settle-y": offset[direction].y,
    ...(delay ? { "--settle-delay": `${Math.round(delay * 1000)}ms` } : {}),
  } as CSSProperties;

  return (
    <Component ref={ref} className={className} style={style}>
      {children}
    </Component>
  );
}

/** Staggered container — children should be <RevealItem>. */
export function RevealGroup({
  children,
  className,
  stagger = 0.08,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  const ref = useSettle<HTMLDivElement>("data-settle-group");
  return (
    <div
      ref={ref}
      className={cn(className)}
      style={{ "--settle-stagger": `${Math.round(stagger * 1000)}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

export function RevealItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className} data-settle-item="">
      {children}
    </div>
  );
}
