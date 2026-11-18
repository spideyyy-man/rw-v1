import { school } from "@/data/school";

/**
 * One place for every contact route, so each intent has one label and one
 * link format across the site (header, menu, action bar, footer, forms).
 * The facts behind them (numbers, email, address) are in src/data/school.ts.
 *
 *   Enquire  → /admissions#enquiry            "Admission Enquiry" ("Enquire" in the bar)
 *   Call     → tel:+917708050500              "Call" / "Call +91 77080 50500"
 *   WhatsApp → https://wa.me/<digits>?text=…  "Ask on WhatsApp" ("WhatsApp" in the bar)
 *   Visit    → Google Maps directions         "Get directions" ("Directions" in the bar)
 */

export const ENQUIRY_HREF = "/admissions#enquiry" as const;

export const phoneHref = `tel:+${school.contact.phoneDigits}`;
export const phoneLabel = school.contact.phone;

/** WhatsApp click-to-chat to the school office, with `text` already typed in. */
export function whatsappHref(text: string) {
  return `https://wa.me/${school.contact.whatsappDigits}?text=${encodeURIComponent(text)}`;
}

/** A short pre-filled WhatsApp question that greets the school and names the source. */
export function whatsappAsk(question = "I have a question.") {
  return whatsappHref(`Hello ${school.name}, ${question} (From the school website)`);
}

/** Directions in Google Maps (opens the Maps app on phones). */
export const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  school.contact.mapQuery,
)}`;

export const emailHref = `mailto:${school.contact.email}`;

export function mailtoHref(subject: string, body: string) {
  return `${emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
