import Link from "next/link";
import { MapPin, Phone, Mail, Clock, MessageCircle, Navigation } from "lucide-react";
import { school } from "@/data/school";
import { footerNav } from "@/data/navigation";
import { directionsHref, emailHref, phoneHref, phoneLabel, whatsappAsk } from "@/lib/contact";
import { Logo } from "@/components/shared/Logo";
import { Container } from "@/components/shared/Container";
import { CurrentYear } from "@/components/shared/CurrentYear";

/**
 * Footer: the same contact routes, in the same order, on every page
 * (WCAG 3.2.6). All text is solid and 14px or larger; every link is at
 * least 24px tall (44px on phones).
 */
export function Footer() {
  const navLink =
    "inline-flex min-h-11 min-w-11 items-center underline-offset-4 transition-colors hover:text-white hover:underline lg:min-h-8";
  const contactLink =
    "inline-flex min-h-11 items-center gap-3 underline-offset-4 transition-colors hover:text-white hover:underline lg:min-h-8";

  return (
    <footer className="relative mt-auto overflow-clip bg-navy-900 text-on-dark-soft">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(50% 60% at 85% 0%, rgba(23,107,80,0.4), transparent 60%)",
        }}
      />
      <Container className="relative py-14 md:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.5fr] lg:gap-12">
          {/* Column 1 */}
          <div>
            <Logo variant="light" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-on-dark-soft">
              {school.name} is managed by {school.trust}, nurturing students through
              academics, Islamic values and co-curricular experiences.
            </p>
          </div>

          {/* Column 2 */}
          <nav aria-labelledby="footer-explore">
            <h2 id="footer-explore" className="text-[0.9375rem] font-semibold text-gold-300">
              Explore
            </h2>
            <ul className="mt-3 flex flex-col text-[0.9375rem]">
              {footerNav.explore.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={navLink}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3 */}
          <nav aria-labelledby="footer-academics">
            <h2 id="footer-academics" className="text-[0.9375rem] font-semibold text-gold-300">
              School life
            </h2>
            <ul className="mt-3 flex flex-col text-[0.9375rem]">
              {footerNav.academics.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={navLink}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 4 */}
          <div>
            <h2 className="text-[0.9375rem] font-semibold text-gold-300">Contact the school</h2>
            <address className="mt-4 flex gap-3 text-[0.9375rem] not-italic leading-relaxed">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>{school.contact.addressLines.join(", ")}</span>
            </address>
            <ul className="mt-2 flex flex-col text-[0.9375rem]">
              <li>
                <a href={directionsHref} target="_blank" rel="noopener noreferrer" className={contactLink}>
                  <Navigation className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  Get directions
                </a>
              </li>
              <li>
                <a href={phoneHref} className={contactLink}>
                  <Phone className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  Call {phoneLabel}
                </a>
              </li>
              <li>
                <a href={whatsappAsk()} target="_blank" rel="noopener noreferrer" className={contactLink}>
                  <MessageCircle className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  Ask on WhatsApp
                </a>
              </li>
              <li>
                <a href={emailHref} className={`${contactLink} break-all`}>
                  <Mail className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  {school.contact.email}
                </a>
              </li>
            </ul>
            <p className="mt-2 flex items-center gap-3 text-[0.9375rem]">
              <Clock className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              School hours {school.timings.label}
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-sm text-on-dark-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CurrentYear /> {school.name}. All rights reserved.
          </p>
          <ul className="flex items-center gap-6">
            <li>
              <Link href="/privacy" className={navLink}>
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className={navLink}>
                Terms &amp; Conditions
              </Link>
            </li>
            {/* Social links intentionally omitted until official URLs are supplied. */}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
