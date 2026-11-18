# Forms that convert on a phone

Working, tested code: `examples/enquiry-form.html` (behaviour tests in `examples/test-examples.cjs`). Copy it and change the fields; do not rebuild from scratch.

## 1. Before the first field

- **Do they need a form at all?** For many Indian parents a WhatsApp message is the form. Offer WhatsApp and Call beside the form, not instead of it: the office needs a record, and some parents want a call back.
- **Count fields against need.** A school enquiry needs: parent's name, mobile number. Useful but optional: child's date of birth or class, reply language. Everything else (address, documents, fees) comes from the office later.
- **Say why and what next** above or beside the button: "The school office replies on WhatsApp." Promise times only if the client confirmed them.

## 2. Layout

- One column. Label above the field, hint under the label, error between hint and field (GOV.UK order), so the error is read before typing.
- Field height 48 to 56 px; input text at least 16 px (smaller text makes iOS zoom the page on focus).
- Width hints the expected length (day box narrow, year box wider, name full width).
- The main action full width on phones, 56 px tall, label says what happens ("Send on WhatsApp", not "Submit").
- An alternative route right under it: "Prefer to talk? Call +91 …".

## 3. The right keyboard and autofill

| Field | Markup | Why |
|---|---|---|
| Name | `type="text" autocomplete="name" autocapitalize="words" spellcheck="false"` | Autofill; no red squiggles on Indian names |
| Mobile (India) | `type="tel" autocomplete="tel-national"` | Phone keypad; fills the 10-digit number people expect to type. Use `tel` when you want `+91…` |
| Email | `type="email" autocomplete="email"` | @ keyboard |
| Child's date of birth | three `type="text" inputmode="numeric"` boxes, `autocomplete="off"` | Numeric keypad; GOV.UK uses three boxes for memorable dates. **Not** `bday-day/month/year`: autofill tokens describe the person filling the form, so they would insert the *parent's own* birthday |
| Parent's own birthday (rare) | `autocomplete="bday-day"` etc. | Correct only for the person filling the form |
| Pincode | `type="text" inputmode="numeric" autocomplete="postal-code" maxlength="6"` | Not `type="number"` (spinners, scroll changes value, drops leading zeros) |
| Search | `type="search"` + `enterkeyhint="search"` | Clear button, search key |

`enterkeyhint="next"` on all but the last field moves people through the form on a phone keyboard. Never `autofocus` on page load (it jumps the page and confuses screen-reader users; web.dev Learn Forms).

WCAG 1.3.5 (Identify Input Purpose, AA) requires the `autocomplete` token on fields that collect the user's own personal data.

## 4. Validation that helps

**Accept generously, store strictly (Postel's law).** The tested phone rule strips spaces and dashes, drops `+91` or a leading `0`, then requires 10 digits starting 6 to 9 (Indian mobile numbers). "+91 98765-43210", "098765 43210" and "9876543210" all pass.

**Timing: reward early, punish late.**
- Do not flag a field while the person is still typing into it for the first time.
- Check when they leave a field they changed (`focusout`).
- Once a field shows an error, re-check on every keystroke so the error clears the moment it is fixed.
- On submit, check everything.

CSS can do the timing alone with `:user-invalid` / `:user-valid` (match only after interaction or a submit attempt; supported in current Chrome, Firefox and Safari). It does not set `aria-invalid` and cannot write your message, so the example uses a small script; Chrome's guide shows a script that syncs `aria-invalid` with `:user-invalid` if you prefer the CSS route.

**Messages:** specific, in plain words, and say how to fix it.

| Situation | Message |
|---|---|
| Required field empty | Enter your name |
| Phone wrong length | Enter a 10-digit mobile number, like 98765 43210 |
| Date part missing | Date of birth must include a year |
| Impossible date | Date of birth must be a real date |
| Future date | Date of birth must be in the past |
| Server failed | We could not send this just now. Your details are still here. Try again, or call the office. |

**Wiring:** the error element has an id; the input lists it in `aria-describedby` (with the hint); `aria-invalid="true"` while wrong. The error shows as text + icon + thicker border + tinted ground: never colour alone.

**On submit with errors (GOV.UK error summary pattern):**
1. Show a summary box at the top: heading "Please check these" (or "There is a problem"), a list of links, one per error, same wording as the inline message.
2. Move focus to the summary (`tabindex="-1"`), so screen readers read it.
3. Prefix the page title with "Error: ".
4. Each link focuses its field and scrolls its label into view.

All four are covered by the tests.

## 5. Keep what they typed

- Never clear the form on error, on a failed send, or on going back.
- A draft in `sessionStorage` (this tab only, gone when the tab closes) survives reloads and accidental back-swipes. Clear it on success. Tested.
- WCAG 3.3.7 Redundant Entry (A): do not ask twice for what they already gave. Pass the class finder's date of birth into the form (`?dob=YYYY-MM-DD` in the example; tested).

## 6. Sending from a static site

Static hosting has no server, so pick one:

| Route | How | Trade-off |
|---|---|---|
| **WhatsApp handoff** (default in the example) | Build the message, open `https://wa.me/<digits>?text=<encoded>`; show a confirmation with a fallback link | No server, lands where the office already works. The parent must press Send in WhatsApp; the site cannot confirm it arrived |
| **Form service endpoint** | `fetch(endpoint, { method: 'POST', body })` to a hosted form backend; set `data-endpoint` in the example | Office gets email/sheet rows; adds a third party that holds personal data, so name it in the privacy notice |
| **Host's form handling** | Some static hosts parse forms at deploy time | Ties the site to that host |
| **mailto:** | Last resort | Fails silently on phones with no mail app |

The example's POST path is tested for both failure (says so, keeps data, offers a call, button not stuck busy) and success (confirmation shown and focused).

Spam: a hidden honeypot field and a time-to-submit check stop most bots on small sites. Avoid CAPTCHAs that ask people to solve puzzles: WCAG 3.3.8 (Accessible Authentication) applies to log-ins, and puzzle CAPTCHAs on an enquiry form cost real enquiries.

## 7. Privacy notice and consent (India)

- One plain sentence by the button: what you collect, why, who sees it, and a link to the full notice. Example: "We use these details only to answer this enquiry. We do not share them."
- Collect only what the purpose needs (data minimisation). Do not ask for the child's name in a first enquiry.
- India's Digital Personal Data Protection Rules were notified in November 2025 with most obligations phased in over 18 months (reported in-force date for many duties: May 2027). They include verifiable parental consent for children's data, with exemptions for educational institutions for specified purposes. This is a summary, not legal advice: have the client's adviser confirm what applies before launch.

## 8. Test checklist (all automated in the example tests)

- [ ] Correct `type`, `autocomplete`, `inputmode` per field
- [ ] Inputs ≥ 16 px text, controls ≥ 48 px tall
- [ ] Empty submit: summary shown and focused, title "Error: …", only required fields flagged
- [ ] Summary links focus the field
- [ ] Error text tied with `aria-describedby`; `aria-invalid` set and cleared
- [ ] Error clears while typing the fix
- [ ] Generous input accepted (phone formats)
- [ ] Specific messages for impossible and future dates
- [ ] Draft survives reload; pre-fill from the previous step works
- [ ] Success message focused; handoff URL encoded and readable in each language
- [ ] Network failure keeps data and offers another route
- [ ] Manually: screen reader announces label, hint, error; keyboard-only completion; a real Android phone with the on-screen keyboard open

## Sources

- web.dev, Learn Forms (placeholders, inputmode, validation): https://web.dev/learn/forms/ · Autofill: https://web.dev/learn/forms/autofill
- web.dev, Sign-up form best practices: https://web.dev/articles/sign-up-form-best-practices
- Chrome for Developers, Validate input after interaction (`:user-invalid`): https://developer.chrome.com/docs/modern-web-guidance/guides/forms/validate-input-after-interaction
- Chrome for Developers, Accessible error announcement: https://developer.chrome.com/docs/modern-web-guidance/guides/accessibility/accessible-error-announcement
- MDN, autocomplete tokens: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete · inputmode: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode · :user-invalid: https://developer.mozilla.org/en-US/docs/Web/CSS/:user-invalid
- GOV.UK Design System, Dates (memorable dates such as date of birth use three boxes, not a calendar): https://design-system.service.gov.uk/patterns/dates/
- GOV.UK Design System, Validation: https://design-system.service.gov.uk/patterns/validation/ · Error summary: https://design-system.service.gov.uk/components/error-summary/ · Question pages: https://design-system.service.gov.uk/patterns/question-pages/
- W3C WAI, Forms tutorial: https://www.w3.org/WAI/tutorials/forms/
- NN/g, Placeholders are harmful: https://www.nngroup.com/articles/form-design-placeholders/ · Web form design: https://www.nngroup.com/articles/web-form-design/
- WhatsApp click to chat: https://faq.whatsapp.com/5913398998672934
- DPDP Rules 2025 highlights: https://www.scconline.com/blog/post/2025/12/26/digital-personal-data-protection-rules-2025-key-highlights/
