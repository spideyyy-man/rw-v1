import Link from "next/link";
import { Phone, MessageCircle, MapPin, ClipboardList } from "lucide-react";
import { ENQUIRY_HREF, directionsHref, phoneHref, whatsappAsk } from "@/lib/contact";

/**
 * Phone and tablet quick actions, in the thumb zone on every page, in the
 * same order everywhere (WCAG 3.2.6 Consistent Help): Call · WhatsApp ·
 * Directions · Enquire. Icon AND word on each. Solid navy ground.
 * Hidden on laptops (the header carries the actions there) and while a
 * form field has focus (globals.css), so it never covers the keyboard.
 */
export function ActionBar() {
  const base =
    "flex flex-col items-center justify-center gap-1 px-1 text-sm font-semibold leading-tight transition-colors";
  const item = `${base} min-h-16 text-white active:bg-white/10`;

  return (
    <nav
      aria-label="Quick actions"
      className="action-bar tone-dark fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-navy-900 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(11,20,36,0.18)] lg:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-4">
        <li>
          <a href={phoneHref} className={item}>
            <Phone className="h-5 w-5 text-gold-300" aria-hidden="true" />
            Call
          </a>
        </li>
        <li>
          <a
            href={whatsappAsk()}
            target="_blank"
            rel="noopener noreferrer"
            className={item}
          >
            <MessageCircle className="h-5 w-5 text-gold-300" aria-hidden="true" />
            WhatsApp
          </a>
        </li>
        <li>
          <a
            href={directionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className={item}
          >
            <MapPin className="h-5 w-5 text-gold-300" aria-hidden="true" />
            Directions
          </a>
        </li>
        <li className="flex p-1.5">
          <Link
            href={ENQUIRY_HREF}
            className={`${base} w-full rounded-[var(--radius-md)] bg-gold text-navy active:bg-gold-300`}
          >
            <ClipboardList className="h-5 w-5" aria-hidden="true" />
            Enquire
          </Link>
        </li>
      </ul>
    </nav>
  );
}
