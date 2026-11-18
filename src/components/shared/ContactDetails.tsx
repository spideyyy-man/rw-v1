import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { school } from "@/data/school";
import { directionsHref, emailHref, phoneHref, phoneLabel, whatsappAsk } from "@/lib/contact";

/**
 * The school's contact routes as one list, used on the home page and the
 * Contact page, in the same order as the footer and the phone action bar.
 * Each route says what happens (Call…, Ask on WhatsApp, Get directions)
 * and each link is a 44px target.
 */
export function ContactDetails({ showDays = false }: { showDays?: boolean }) {
  const link =
    "inline-flex min-h-11 items-center font-semibold text-navy underline decoration-line decoration-2 underline-offset-4 transition-colors hover:text-emerald hover:decoration-emerald";
  const icon =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-emerald/10 text-emerald";

  return (
    <ul className="flex flex-col gap-4">
      <li className="flex gap-4">
        <span className={icon} aria-hidden="true">
          <MapPin className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <div>
          <p className="text-sm text-muted">Address</p>
          <address className="mt-0.5 font-medium not-italic text-navy">
            {school.contact.addressLines.join(", ")}
          </address>
          <a href={directionsHref} target="_blank" rel="noopener noreferrer" className={link}>
            Get directions
          </a>
        </div>
      </li>
      <li className="flex gap-4">
        <span className={icon} aria-hidden="true">
          <Phone className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <div>
          <p className="text-sm text-muted">Phone</p>
          <a href={phoneHref} className={link}>
            Call {phoneLabel}
          </a>
        </div>
      </li>
      <li className="flex gap-4">
        <span className={icon} aria-hidden="true">
          <MessageCircle className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <div>
          <p className="text-sm text-muted">WhatsApp</p>
          <a href={whatsappAsk()} target="_blank" rel="noopener noreferrer" className={link}>
            Ask on WhatsApp
          </a>
        </div>
      </li>
      <li className="flex gap-4">
        <span className={icon} aria-hidden="true">
          <Mail className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <p className="text-sm text-muted">Email</p>
          <a href={emailHref} className={`${link} break-all`}>
            {school.contact.email}
          </a>
        </div>
      </li>
      <li className="flex gap-4">
        <span className={icon} aria-hidden="true">
          <Clock className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <div>
          <p className="text-sm text-muted">School hours</p>
          <p className="mt-0.5 font-medium text-navy">
            {school.timings.label}
            {showDays ? ` · ${school.timings.days}` : ""}
          </p>
        </div>
      </li>
    </ul>
  );
}
