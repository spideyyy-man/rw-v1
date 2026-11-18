"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X, ChevronDown, Phone, MessageCircle } from "lucide-react";
import { navigation } from "@/data/navigation";
import { Logo } from "@/components/shared/Logo";
import { LinkButton } from "@/components/shared/Button";
import { Collapse } from "@/components/shared/Collapse";
import { ENQUIRY_HREF, phoneHref, phoneLabel, whatsappAsk } from "@/lib/contact";
import { EASE_OUT, gsap, useGSAP, withMotionPreference } from "@/lib/gsap";
import { usePresence } from "@/lib/usePresence";
import { cn } from "@/lib/utils";

/**
 * Site menu for phones, tablets and small laptops (below 1280px).
 * A labelled "Menu" button opens a modal drawer: focus moves to Close,
 * Tab stays inside, Escape or the backdrop closes it, and focus returns
 * to the Menu button. The drawer slides in from the right and back out
 * (GSAP); with reduced motion it opens and closes at once.
 */
export function MobileMenu({
  open,
  setOpen,
  solid,
  isActive,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  solid: boolean;
  isActive: (href: string) => boolean;
}) {
  const pathname = usePathname();
  const { rendered, exited } = usePresence(open);
  const [expanded, setExpanded] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Close on route change.
  useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);

  // Slide in when opened; slide out, then unmount, when closed.
  useGSAP(
    () => {
      if (!rendered) return;
      const backdrop = backdropRef.current;
      const drawer = drawerRef.current;
      withMotionPreference((motionOK) => {
        if (open) {
          if (!motionOK) return;
          gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.25 });
          gsap.fromTo(drawer, { xPercent: 100 }, { xPercent: 0, duration: 0.35, ease: EASE_OUT });
          return;
        }
        if (!motionOK) return exited();
        gsap.to(backdrop, { opacity: 0, duration: 0.25 });
        gsap.to(drawer, { xPercent: 100, duration: 0.35, ease: EASE_OUT, onComplete: exited });
      });
    },
    { dependencies: [open, rendered], revertOnUpdate: true },
  );

  // Lock background scroll, move focus in, trap Tab, close on Escape.
  useEffect(() => {
    if (!open) {
      if (wasOpen.current) triggerRef.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => closeRef.current?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || !drawerRef.current) return;
      const items = drawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-[0.9375rem] font-semibold transition-colors xl:hidden",
          solid
            ? "text-navy ring-1 ring-inset ring-field hover:bg-white"
            : "text-white ring-1 ring-inset ring-white/40 hover:bg-white/10",
        )}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
        <span className="max-[359px]:sr-only">Menu</span>
      </button>

      {rendered && (
        <div className="fixed inset-0 z-[60] xl:hidden">
          {/* Backdrop (pointer only; keyboard users have Close and Escape) */}
          <div
            ref={backdropRef}
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-navy-900/60 backdrop-blur-sm"
          />

          {/* Drawer */}
          <div
            ref={drawerRef}
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="tone-light absolute right-0 top-0 flex h-full w-[min(90vw,23rem)] flex-col bg-ivory shadow-float"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <Logo variant="dark" />
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[0.9375rem] font-semibold text-navy ring-1 ring-inset ring-field transition-colors hover:bg-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
                Close
              </button>
            </div>

            <nav aria-label="Site" className="flex-1 overflow-y-auto px-3 py-3">
              <ul className="flex flex-col gap-0.5">
                {navigation.map((item) => {
                  const active = isActive(item.href);
                  const isOpen = expanded === item.href;
                  const subId = `sub-${item.href.replace(/\W+/g, "") || "home"}`;
                  return (
                    <li key={item.href}>
                      <div className="flex items-center">
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex min-h-12 flex-1 items-center rounded-[var(--radius-sm)] px-3 text-base font-medium transition-colors",
                            active
                              ? "bg-white text-emerald underline decoration-gold decoration-2 underline-offset-[6px]"
                              : "text-navy hover:bg-white",
                          )}
                        >
                          {item.label}
                        </Link>
                        {item.children && (
                          <button
                            type="button"
                            aria-label={`${item.label}: more links`}
                            aria-expanded={isOpen}
                            aria-controls={subId}
                            onClick={() => setExpanded(isOpen ? null : item.href)}
                            className="ml-1 inline-flex h-12 w-12 items-center justify-center rounded-full text-muted hover:bg-white"
                          >
                            <ChevronDown
                              className={cn("h-5 w-5 transition-transform", isOpen && "rotate-180")}
                              aria-hidden="true"
                            />
                          </button>
                        )}
                      </div>

                      {item.children && (
                        <Collapse id={subId} open={isOpen} className="[--collapse-ms:200ms]">
                          <ul className="pl-4">
                            {item.children.map((child) => (
                              <li key={child.label + child.href}>
                                <Link
                                  href={child.href}
                                  className="flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 text-[0.9375rem] text-muted transition-colors hover:bg-white hover:text-navy"
                                >
                                  {child.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </Collapse>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex flex-col gap-2.5 border-t border-line px-5 py-4">
              <LinkButton href={ENQUIRY_HREF} className="w-full">
                Admission Enquiry
              </LinkButton>
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={phoneHref}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-3 text-sm font-semibold text-navy ring-1 ring-inset ring-field"
                >
                  <Phone className="h-4 w-4 text-emerald" aria-hidden="true" />
                  Call
                </a>
                <a
                  href={whatsappAsk()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-3 text-sm font-semibold text-navy ring-1 ring-inset ring-field"
                >
                  <MessageCircle className="h-4 w-4 text-emerald" aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
              <p className="text-center text-sm text-muted">Office: {phoneLabel}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
