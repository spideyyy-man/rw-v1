# ui-ux-pro examples

Copy-ready patterns for static HTML/CSS/vanilla JS sites. No framework, no build step. Each one was run in real Chrome (156, Windows) through playwright-core, and the behaviour tests pass.

| File | Pattern | Read with |
|---|---|---|
| `tokens.css` | Three-tier tokens (primitive → semantic → component), 4 px spacing, fluid type steps, Tamil overrides, focus ring, button states, reduced motion | references/visual-system.md |
| `chrome.html` | Sticky header (partial persistence, never hides with focus inside), disclosure menu, language link in its own script, phone action bar with safe-area insets, `scroll-padding` for Focus Not Obscured, bar hides while typing | references/ia-navigation.md, mobile-ergonomics.md |
| `enquiry-form.html` | Mobile enquiry form: autocomplete/inputmode, three-box date of birth, generous phone parsing, inline errors (reward early, punish late), GOV.UK error summary, WhatsApp handoff in English or Tamil, optional POST endpoint with busy/failure/success states, draft kept in sessionStorage, `?dob=` pre-fill | references/forms.md |
| `type-and-colour.html` | English + Tamil type ramp, buttons under text expansion at 320 px, live WCAG contrast table for every declared token pair | references/visual-system.md, multilingual.md |
| `bad-page.html` | Negative control for `scripts/ux-audit.cjs`: every problem is deliberate. Never copy from it | scripts/ux-audit.cjs |

## Run the tests

```bash
node test-examples.cjs        # 32 checks; writes shots/*.png and shots/results.json
```

Needs playwright-core (found via `$PW_CORE`, the project's `node_modules`, or `D:/RW/v2/node_modules/playwright-core`) and Chrome (`$CHROME_PATH` or the default install path). The script serves this folder on a random local port and stubs `wa.me`, so nothing leaves the machine.

## What was tested (last run: 32 passed, 0 failed)

**chrome.html** at 360 × 740 (touch), 1366 × 768, 320 × 640 and with reduced motion:
- Menu button toggles `aria-expanded` and the menu; Escape closes it and returns focus to the button.
- Action bar: 4 labelled actions, each 90 × 64 px.
- `tel:` uses `+<country code>`, `wa.me` uses digits only.
- Header hides after scrolling down and returns on a 60 px scroll up (and stays put while it holds focus).
- Focus Not Obscured: tabbing through every focus stop, sampling a 5 × 5 grid of points with `elementFromPoint`: 0 stops fully hidden. Negative control: with `scroll-padding` removed, 2 stops ended fully under the action bar.
- Action bar hidden while a text field has focus.
- Laptop: nav visible, Menu and action bar hidden.
- No horizontal scroll at 320 px. (First run failed: 66 px overflow at 320 px and the Menu button clipped at 360 px. Fixed by the phone header budget in the CSS.)
- Reduced motion: header transition collapses to 1 ms.

**enquiry-form.html** at 360 × 740:
- `autocomplete="name"`, `tel-national`, `type="tel"`, numeric date boxes with `autocomplete="off"`.
- Inputs 16 px+ text, controls 48 px+ tall.
- Empty submit: summary shown and focused, title "Error: …", only the two required fields flagged.
- Summary link moves focus into the field; error tied by `aria-describedby`.
- "12345" flagged on blur; the error clears while typing "+91 98765-43210".
- "098765 43210", "9876543210", "919876543210" accepted.
- 31/2/2020 → "must be a real date"; next year → "must be in the past".
- Typed values survive a reload; `?dob=2020-03-09` pre-fills the date.
- Valid submit opens `wa.me/919876543210?text=…` with "Name: …", "Mobile: 98765 43210", "Child's date of birth: 14 June 2021", "Class: UKG"; confirmation focused with a fallback link.
- Tamil reply writes the message in Tamil (greeting and month name).
- POST mode: a 500 response shows a failure message with a call link, keeps the typed data, and leaves the button usable; a 200 shows the focused confirmation.

**type-and-colour.html** at 390 × 844 and 320 × 640:
- All 14 declared token pairs pass WCAG AA (lowest: input border 3.59:1 on canvas, need 3).
- Tamil block: line height 1.75 (English 1.6), no uppercase, no tracking, small text 15 px. (First run failed at 1.6: the token changed but inherited text kept the English value. Fixed by restating `font-family` and `line-height` on `[lang|="ta"]`.)
- CDP `CSS.getPlatformFontsForNode`: Tamil glyphs rendered by Nirmala UI (a real Tamil font, no missing-glyph boxes).
- Tamil and English buttons wrap, never overflow, at 320 px (Tamil buttons grow to 58 px tall).
- No horizontal scroll at 320 px.

**All pages:** no console or page errors (a deliberate 500 in the POST test is excluded).

**scripts/ux-audit.cjs** against these files: 0 FAIL on chrome, form and type pages; 22 FAIL items on `bad-page.html` (missing lang, blocked zoom, Tamil without lang, no h1, no main, image without alt, targets under 24 px, unlabelled input, 2.81:1 grey text, 100 px reflow overflow, a focus stop hidden under a fixed footer, an infinite animation under reduced motion) plus the expected WARNs.

## Not tested here

A real phone's on-screen keyboard, iOS Safari, TalkBack/VoiceOver announcements, and real WhatsApp delivery. Test those by hand (references/qa-checklist.md).
