# Conversion paths

A school, clinic or local service converts when a person makes contact: a call, a WhatsApp message, a form, a visit. Design those routes first; the rest of the site feeds them.

## 1. Map every route, then rank them

| Route | Best for | Cost to the visitor | Build on static hosting |
|---|---|---|---|
| **WhatsApp** | India and most of the Global South; parents already chat with the school there | Lowest: opens an app they live in, message pre-written | `https://wa.me/<digits>?text=<encoded>` link. No server |
| **Call** | Urgent or older visitors; grandparents | Low on a phone, impossible on a laptop | `tel:+91XXXXXXXXXX`. Show the number as text too |
| **Enquiry form** | Out of hours, people who want a call back, the record the office needs | Medium: typing on a phone | Form service endpoint, or hand off to WhatsApp (see forms.md) |
| **Visit** | The real decision for schools and clinics | High, but highest intent | Address as text, a map link, hours, "Questions to ask on your visit" |
| **Email** | Formal documents, NRIs, some clinics | Medium | `mailto:` plus a copy button |

Rank by how this client's people actually reach them. For an Indian school, the order is usually WhatsApp, call, visit, form, email. Ask; do not assume.

## 2. One label per intent, used everywhere

Pick the words once and reuse them on every page, in the header, the action bar, end bands and the footer: "Admissions enquiry", "Ask on WhatsApp", "Call the school", "Get directions". Two names for one action ("Enquire now" here, "Contact us" there) make people wonder if they are different things (Nielsen heuristic 4, consistency).

Labels say what happens: "Ask on WhatsApp" beats "Chat"; "Call +91 77080 50500" beats "Call us" on a laptop where it cannot dial.

## 3. Hierarchy on a page

- **One primary action per screen.** Filled, highest contrast. Everything else is secondary (outline) or a text link (Von Restorff effect: the one that differs is the one noticed).
- **Primary action in the first screen** on phone and laptop, without scrolling (check at 360x740 and 1366x768).
- **Repeat at decision points:** after a section that answers a worry (fees, safety, results), offer the next step right there. Goal-gradient effect: people push harder near the end, so the end band of every page carries the actions.
- **Do not disable the submit button** to signal an invalid form; show what is wrong instead (web.dev Learn Forms).

## 4. WhatsApp handoff done properly

- Number in international format, digits only: `https://wa.me/919876543210`. No `+`, no zeros, no dashes (WhatsApp Help Center).
- Pre-filled text, URL-encoded with `encodeURIComponent`, short, in the visitor's language, and identifying the source: "Hello, I would like to ask about admission for UKG." The office then knows what to answer.
- `https://wa.me/?text=...` (no number) lets the visitor choose a contact: right for "Send to family" share buttons, wrong for contacting the school.
- On laptops `wa.me` opens WhatsApp Web or the desktop app; also show the number as text so people can type it.
- Label it with the word WhatsApp and the official glyph; follow WhatsApp's brand guidance for the icon. Never only an icon.
- Tested pattern: `examples/enquiry-form.html` (builds the message, opens it, keeps a fallback link, works in English and Tamil).

## 5. Sticky actions on phones

A bottom bar with three or four labelled actions (Call, WhatsApp, Directions, Enquire) puts contact in the thumb zone on every page. Rules: labelled icons, 48 px+ tall, safe-area padding, `scroll-padding-bottom` so it never hides focus, and it gets out of the way while a text field is focused. Full detail and tested code in mobile-ergonomics.md and `examples/chrome.html`.

## 6. Reduce the work, not the information

- **Ask for less.** Every field must earn its place. For a school enquiry: name, mobile, optionally the child's date of birth or class. Fees, documents, address come later from the office.
- **Answer the blocking questions before the form:** fees (or "the office shares the fee list on WhatsApp"), age rule, documents, timings. A parent who cannot find them calls instead, or leaves.
- **Say what happens next** right by the button: "The office replies on WhatsApp during school hours." Only promise a response time the client has confirmed.
- **Carry data forward:** a class finder that asks for the date of birth should pass it into the enquiry form (WCAG 3.3.7 Redundant Entry, tested in `examples/enquiry-form.html` with `?dob=`).

## 7. Measure without spying

Count conversions, not people:

- Tag outbound actions with a simple event (click on `tel:`, `wa.me`, form success). A privacy-friendly, cookie-free analytics service, or the client's own form-service dashboard, is enough.
- Add a source hint in the WhatsApp pre-fill ("from the website") so the office can count website leads by hand.
- Do not add tracking pixels, session recording or fingerprinting to a school or clinic site. Children and patients are involved; the trust cost is higher than the data is worth. India's DPDP Rules 2025 also restrict tracking and behavioural monitoring of children (with exemptions for educational institutions that the client's adviser should confirm).

## 8. A showcase site still has to convert

If the site doubles as the designer's portfolio piece, conversion is part of the craft being shown. Awwwards' public scoring gives Usability 30% of the score and Design 40%; a beautiful site that hides the phone number loses points there too. The pitch to the next client is measurable: enquiries per month before and after, Core Web Vitals on a real phone, the accessibility statement. Capture those numbers at launch. Jury criteria, case studies and the pitch itself live in the `showcase-site` skill.

## Sources

- WhatsApp Help Center, How to use click to chat: https://faq.whatsapp.com/5913398998672934
- NN/g, 10 usability heuristics (updated 2024): https://www.nngroup.com/articles/ten-usability-heuristics/
- Laws of UX (Von Restorff, Goal-gradient, Hick, Fitts): https://lawsofux.com/
- web.dev, Learn Forms: https://web.dev/learn/forms/
- W3C, Understanding 3.3.7 Redundant Entry: https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html
- Awwwards evaluation system: https://www.awwwards.com/about-evaluation/
- DPDP Rules 2025 summary (notified November 2025, phased): https://www.scconline.com/blog/post/2025/12/26/digital-personal-data-protection-rules-2025-key-highlights/
- Deeper: design-skills plugin `ux-strategy` (metrics, JTBD) and `ux-writing` (CTA copy).
