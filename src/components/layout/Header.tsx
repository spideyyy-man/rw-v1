"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { navigation } from "@/data/navigation";
import { Logo } from "@/components/shared/Logo";
import { LinkButton } from "@/components/shared/Button";
import { ENQUIRY_HREF } from "@/lib/contact";
import { MobileMenu } from "./MobileMenu";
import { cn } from "@/lib/utils";

/**
 * Site header. Always on a SOLID ground: navy over the dark page tops,
 * ivory once the page scrolls. (It was transparent, so its white text had
 * no ground of its own.) Laptop (≥1280px): one-line nav + Admission
 * Enquiry. Below that: brand, Admission Enquiry (≥640px) and a labelled
 * Menu button; phones also get the bottom action bar.
 */
export function Header() {
  const pathname = usePathname();
  // Solid ivory once the page has scrolled; navy over the dark page tops.
  const [solid, setSolid] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // The logo is the home link on laptops, so "Home" is left out of the bar.
  const desktopNav = navigation.filter((item) => item.href !== "/");

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        solid ? "bg-ivory shadow-soft" : "bg-navy-900",
      )}
    >
      <div className="container-rw flex h-[var(--header-h)] items-center justify-between gap-4 xl:gap-6">
        <Link
          href="/"
          aria-label="Rightway Matriculation School, home"
          className="shrink-0 rounded-[var(--radius-sm)]"
        >
          <Logo variant={solid ? "dark" : "light"} />
        </Link>

        {/* Laptop navigation */}
        <nav aria-label="Primary" className="hidden xl:block">
          <ul className="flex items-center">
            {desktopNav.map((item) => {
              const active = isActive(item.href);
              const linkColor = solid
                ? active
                  ? "text-emerald"
                  : "text-navy hover:text-emerald"
                : active
                  ? "text-white"
                  : "text-on-dark-soft hover:text-white";
              return (
                <li key={item.href} className="group relative">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex min-h-11 items-center gap-1 whitespace-nowrap rounded-[var(--radius-sm)] px-2.5 text-[0.9rem] font-medium transition-colors",
                      linkColor,
                    )}
                  >
                    {item.label}
                    {item.children && (
                      <ChevronDown
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-180 group-focus-within:rotate-180"
                        aria-hidden="true"
                      />
                    )}
                    {/* current-page / hover underline (not colour alone) */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-2.5 bottom-1 h-0.5 origin-left rounded-full bg-gold transition-transform duration-300",
                        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                      )}
                    />
                  </Link>

                  {item.children && (
                    <div className="invisible absolute left-0 top-full z-10 w-72 translate-y-2 pt-2 opacity-0 transition-[opacity,transform,visibility] duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                      <div className="tone-light overflow-hidden rounded-[var(--radius-md)] border border-line bg-white p-2 shadow-card">
                        {item.children.map((child) => (
                          <Link
                            key={child.label + child.href}
                            href={child.href}
                            className="block rounded-[var(--radius-sm)] px-3 py-2.5 transition-colors hover:bg-ivory"
                          >
                            <span className="block text-sm font-semibold text-navy">
                              {child.label}
                            </span>
                            {child.description && (
                              <span className="mt-0.5 block text-sm text-muted">
                                {child.description}
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LinkButton
            href={ENQUIRY_HREF}
            size="sm"
            variant={solid ? "primary" : "gold"}
            className="hidden whitespace-nowrap sm:inline-flex"
          >
            Admission Enquiry
          </LinkButton>

          {/* Menu below laptop widths */}
          <MobileMenu
            open={openMenu}
            setOpen={setOpenMenu}
            solid={solid}
            isActive={isActive}
          />
        </div>
      </div>
    </header>
  );
}
