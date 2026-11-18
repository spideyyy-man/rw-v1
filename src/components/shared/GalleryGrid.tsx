"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Flip } from "gsap/Flip";
import { X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import {
  gallery as allItems,
  galleryCategories,
  type GalleryCategory,
  type GalleryItem,
} from "@/data/gallery";
import { ImagePlaceholder } from "./ImagePlaceholder";
import { EASE_OUT, gsap, useGSAP, withMotionPreference } from "@/lib/gsap";
import { usePresence } from "@/lib/usePresence";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") gsap.registerPlugin(Flip);

type Filter = GalleryCategory | "All";
const TABS: Filter[] = ["All", ...galleryCategories];

const ratioClass: Record<GalleryItem["ratio"], string> = {
  portrait: "row-span-2",
  landscape: "",
  square: "",
};

/**
 * Picture grid with category filters and a viewer.
 * Motion (GSAP, skipped under reduced motion): when a filter changes, the
 * pictures that stay glide to their new places (Flip) and new ones fade in;
 * the viewer fades in and out, and each picture settles in as it opens.
 */
export function GalleryGrid({
  items = allItems,
  showFilters = true,
  tone = "navy",
}: {
  items?: GalleryItem[];
  showFilters?: boolean;
  tone?: "navy" | "emerald" | "gold";
}) {
  const [filter, setFilter] = useState<Filter>("All");
  // The viewer keeps its picture while it fades out, so `index` outlives `open`.
  const [viewer, setViewer] = useState({ open: false, index: 0 });
  const { rendered, exited } = usePresence(viewer.open);
  // Focus moves into the viewer when it opens and back to the tile on close.
  const openerRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  const filtered = useMemo(
    () => (filter === "All" ? items : items.filter((i) => i.category === filter)),
    [filter, items],
  );

  const close = useCallback(() => setViewer((v) => ({ ...v, open: false })), []);
  const next = useCallback(
    () => setViewer((v) => ({ ...v, index: (v.index + 1) % filtered.length })),
    [filtered.length],
  );
  const prev = useCallback(
    () => setViewer((v) => ({ ...v, index: (v.index - 1 + filtered.length) % filtered.length })),
    [filtered.length],
  );

  const chooseFilter = (t: Filter) => {
    if (t === filter) return;
    if (gridRef.current) flipState.current = Flip.getState(gridRef.current.children);
    setFilter(t);
  };

  // Pictures that stay glide to their new places; new ones fade in.
  useGSAP(
    () => {
      const state = flipState.current;
      flipState.current = null;
      if (!state || !gridRef.current) return;
      const tiles = gridRef.current.children;
      withMotionPreference((motionOK) => {
        if (!motionOK) return;
        Flip.from(state, {
          targets: tiles,
          duration: 0.45,
          ease: EASE_OUT,
          scale: true,
          onEnter: (els) =>
            gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.3, ease: EASE_OUT }),
          onComplete: () => {
            gsap.set(tiles, { clearProps: "transform,opacity" });
          },
        });
      });
    },
    { dependencies: [filter], scope: gridRef },
  );

  // The viewer fades in and out (instant with reduced motion).
  useGSAP(
    () => {
      if (!rendered) return;
      const dialog = dialogRef.current;
      withMotionPreference((motionOK) => {
        if (viewer.open) {
          if (motionOK) gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.2 });
          return;
        }
        if (!motionOK) return exited();
        gsap.to(dialog, { opacity: 0, duration: 0.2, onComplete: exited });
      });
    },
    { dependencies: [viewer.open, rendered], revertOnUpdate: true },
  );

  // Each picture settles in as it opens (and as the arrows page through).
  useGSAP(
    () => {
      if (!viewer.open) return;
      const figure = figureRef.current;
      withMotionPreference((motionOK) => {
        if (!motionOK) return;
        gsap.fromTo(
          figure,
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 0.3, ease: EASE_OUT },
        );
      });
    },
    { dependencies: [viewer.open, viewer.index], revertOnUpdate: true },
  );

  // Focus management for the viewer.
  useEffect(() => {
    if (!viewer.open) {
      openerRef.current?.focus();
      openerRef.current = null;
      return;
    }
    closeRef.current?.focus();
  }, [viewer.open]);

  // Keyboard controls for the viewer.
  useEffect(() => {
    if (!viewer.open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      // Keep Tab inside the viewer while it is open.
      if (e.key === "Tab" && dialogRef.current) {
        const buttons = dialogRef.current.querySelectorAll<HTMLElement>("button");
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [viewer.open, close, next, prev]);

  const active = rendered ? filtered[viewer.index] : undefined;

  return (
    <div>
      {showFilters && (
        <div className="hide-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
          {TABS.map((t) => {
            const on = filter === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => chooseFilter(t)}
                aria-pressed={on}
                className={cn(
                  "inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-[0.9375rem] font-medium transition-colors",
                  on
                    ? "bg-navy text-white"
                    : "border border-field bg-white text-navy hover:border-navy",
                )}
              >
                {t}
              </button>
            );
          })}
        </div>
      )}

      <div
        ref={gridRef}
        className="mt-6 grid auto-rows-[180px] grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4"
      >
        {filtered.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={(e) => {
              openerRef.current = e.currentTarget;
              setViewer({ open: true, index: i });
            }}
            aria-label={`Open image: ${item.caption}`}
            className={cn(
              "group relative overflow-hidden rounded-[var(--radius-md)] shadow-soft focus-visible:outline-2 focus-visible:outline-offset-2",
              ratioClass[item.ratio],
            )}
          >
            <div className="absolute inset-0 transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]">
              <ImagePlaceholder
                label={item.image}
                tone={tone}
                rounded="rounded-none"
                className="h-full w-full"
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-navy-900/0 transition-colors duration-300 group-hover:bg-navy-900/40 group-focus-visible:bg-navy-900/40"
            />
            <span
              aria-hidden="true"
              className="invisible absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100"
            >
              <ZoomIn className="h-7 w-7 text-white" />
            </span>
            <span
              aria-hidden="true"
              className="invisible absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-900 to-transparent p-3 text-left text-sm font-medium text-white opacity-0 transition-opacity duration-300 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100"
            >
              {item.caption}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-10 text-center text-muted">
          There are no pictures in this category. Choose another category above.
        </p>
      )}

      {/* Viewer */}
      {active && (
        <div
          ref={dialogRef}
          className="tone-dark fixed inset-0 z-[70] flex items-center justify-center bg-navy-900/95 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Image viewer: ${active.caption}`}
          onClick={close}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close image viewer"
            className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label="Previous image"
            className="absolute left-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-6"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <figure
            ref={figureRef}
            className="w-full max-w-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <ImagePlaceholder
              label={active.image}
              tone={tone}
              ratio="wide"
              className="w-full"
            />
            <figcaption className="mt-4 text-center text-[0.9375rem] text-white">
              {active.caption}
              <span className="ml-2 text-on-dark-muted">
                ({viewer.index + 1} of {filtered.length})
              </span>
            </figcaption>
          </figure>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label="Next image"
            className="absolute right-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
