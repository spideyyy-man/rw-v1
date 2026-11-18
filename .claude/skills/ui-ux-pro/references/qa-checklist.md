# Pre-launch UX QA checklist

Run on every page template, in each language, before showing the client and again before launch. Automated items first (they are fast), then the human ones (they find the rest). Copy this list into the build folder and tick it with evidence (a screenshot path or a command output).

## A. Automated (about 5 minutes)

```bash
node scripts/ux-audit.cjs http://localhost:PORT/ http://localhost:PORT/admissions.html http://localhost:PORT/contact.html "http://localhost:PORT/?lang=ta" --throttle --budget-kb 1000 --out lab/ux-audit
```

- [ ] Zero FAIL lines on every page and both viewports
- [ ] Every WARN read and either fixed or noted with a reason
- [ ] Phone LCP ≤ 2.5 s throttled; CLS ≤ 0.1; weight within the budget
- [ ] Screenshots in `lab/ux-audit/` opened and looked at
- [ ] Project-specific checks run (for Rightway v4: `node lab/qa.cjs`, `node lab/qa/qa-home.cjs`, `node lab/foundation/check-partials.cjs`)

## B. Tasks (15 minutes, phone first)

On a 360 × 740 viewport, then on a real Android phone:

- [ ] From the home page, start an admissions enquiry in one tap
- [ ] Call and WhatsApp reachable in one tap from every page
- [ ] Find hours, address and the map link in two taps
- [ ] Complete the enquiry form with the on-screen keyboard open; the submit button is reachable; nothing hides the focused field
- [ ] Submit it empty, then with a wrong phone number: errors are clear, specific, and the summary links work
- [ ] The WhatsApp message arrives readable, in the chosen language
- [ ] Switch to the other language on an inner page: you stay on that page; the choice sticks
- [ ] Every experience (walk, film, scene) can be skipped, and the Calm version is complete

## C. Content (10 minutes)

- [ ] Every fact matches the facts register; nothing unconfirmed is visible
- [ ] No "coming soon", lorem, placeholder numbers, test names
- [ ] One label per intent across all pages (search the HTML for each CTA label)
- [ ] Filler words searched for and removed
- [ ] Every photo dated where it is not current; no child names; no faces on share cards
- [ ] Alt text on every meaningful image, in both languages
- [ ] Native speaker signed off the second language, including error messages and WhatsApp pre-fills
- [ ] Footer: address, phone, email, hours, privacy notice, last-checked date

## D. Accessibility by hand (20 minutes per template)

- [ ] Keyboard only: whole page reachable, focus always visible, never under a sticky layer, logical order, Escape closes menus/dialogs and returns focus
- [ ] Skip link works; a second skip past any long experience
- [ ] 200% browser zoom and 400% at 1280 px wide: no loss, no sideways scroll
- [ ] OS text size at maximum on the phone: text grows, nothing clips
- [ ] Screen reader (TalkBack or NVDA): headings list makes sense; the form label, hint and error are read; status messages announced; language switches voice
- [ ] Reduced motion: nothing moves on its own; still version looks designed
- [ ] Contrast measured on text over images and video frames
- [ ] Accessibility statement page published

## E. Visual polish (10 minutes)

- [ ] Squint test passes on each template (scroll-craft taste.md)
- [ ] Every interactive component shows hover, focus-visible, active, disabled/busy, error, success (components-states.md)
- [ ] No text overflow at 320 px in either language; buttons wrap, never clip
- [ ] Browser surfaces themed: selection colour, focus ring, scrollbar, favicon, theme-color
- [ ] Share card (Open Graph) and 404 page exist (production details: `showcase-site` skill)

## F. Technical

- [ ] Zero console errors on all pages at 360 and 1366
- [ ] All links resolve (no 404s); `tel:` and `wa.me` formats correct
- [ ] `<title>` and meta description unique per page; `hreflang` alternates present
- [ ] Images have width/height and modern formats; hero is in the HTML with `fetchpriority="high"`
- [ ] Caching and compression configured on the host
- [ ] Forms: spam protection in place, a test submission received by the office, privacy notice linked
- [ ] Analytics (if any) cookie-free and documented in the privacy notice

## G. Sign-off

Record: date, who checked, devices and browsers used, what was not tested (for example iOS Safari, a real 3G network), and open issues with severity. Say plainly what a green automated run does not prove.
