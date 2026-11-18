# Components and their states

A component is finished when every state is designed, not just the resting one. Use native HTML first: it brings keyboard, focus and screen-reader behaviour for free, and it is lighter on a cheap phone.

## 1. The state matrix

Fill this table for every interactive component before calling it done:

| State | Trigger | Must show | Notes |
|---|---|---|---|
| Default | (none) | Looks pressable (shape, colour, label) | Links in text are underlined |
| Hover | Fine pointer only | Subtle change in 120 to 180 ms | Gate with `@media (hover: hover) and (pointer: fine)`; touch fires sticky hovers |
| Focus-visible | Keyboard, switch, voice | Ring ≥ 2 px, ≥ 3:1 against both the component and the ground, offset 2 to 3 px | `:focus-visible`, never `outline: none` without a replacement |
| Active / pressed | Pointer down | `translateY(1px)` or `scale(.97)` | Instant feedback; Doherty threshold (respond within about 400 ms) |
| Current | You are here | `aria-current="page"` + underline/weight | Not colour alone |
| Selected / checked | Toggles, radios, tabs | Checked mark, not just colour | `aria-pressed` for toggle buttons |
| Disabled | Not available | Lower contrast + reason nearby | Prefer hiding or explaining; disabled controls are skipped by keyboard and give no reason |
| Busy / loading | Waiting on network | Label change ("Sending"), spinner, `aria-busy="true"`, status message | Prevent double submit; always recover (`finally`) |
| Error | Invalid or failed | Text + icon + border, tied by `aria-describedby` | See forms.md |
| Success | Done | What happened + next step, focus moved to it or announced with `role="status"` | |
| Visited | Links to content pages | Optional, subtle | Useful on long FAQ/notice lists |
| Empty | No data yet | Hide the component, or say what goes here and the alternative | Never "coming soon" on a public page |
| Offline / slow | Network down or 2G | Message + an offline route (call number as text) | |

Reduced motion: every state change keeps its opacity or colour cue and drops movement (`prefers-reduced-motion: reduce`). The motion side of states, easing and springs is in the `motion-scroll-pro` skill.

## 2. Native first

| Need | Use | Not |
|---|---|---|
| Action on this page | `<button type="button">` | `<a href="#">`, `<div onclick>` |
| Go somewhere | `<a href>` | `<button onclick="location=...">` |
| Show/hide a section (FAQ) | `<details><summary>` (searchable with find-in-page when `hidden="until-found"` is used for custom panels) | A div toggled by JS with no state |
| Site menu | Disclosure: `<button aria-expanded aria-controls>` + list of links | `role="menu"` (that is for app menus) |
| Modal (enquiry sheet, listening view) | `<dialog>` with `showModal()`: focus trap, Escape, inert background built in | A positioned div |
| Non-modal pop-up (language list, share) | `popover` attribute + `popovertarget` | Hand-rolled click-outside logic |
| Status message | `role="status"` region (polite) | `alert()` |
| Choose one of few | Radios in a `<fieldset>` with `<legend>` | A select with 3 options; custom dropdowns |
| Choose one of many (12 classes) | `<select>` | A custom listbox |
| Date of birth | Three numeric inputs (day, month, year) | A date picker that makes you scroll back 6 years (see forms.md) |

## 3. Buttons

- Height 48 px default (our floor), 56 px for the main form action; WCAG 2.5.8 minimum is 24 px.
- Label: verb + object, 1 to 3 words, fits one line on desktop, may wrap on a phone (wrap, never clip; tested with Tamil labels at 320 px).
- Icon + label; icon `aria-hidden="true"`.
- One primary per view. Secondary is an outline; tertiary is a text link.
- Contrast: label 4.5:1 on its fill; the fill or outline 3:1 against the page ground when it is the only thing showing it is a button.

## 4. Cards, chips, plates, bands

- A card earns its border only when it groups things that must be read together and offers one action. Otherwise use space and a heading. (scroll-craft taste.md: no grids of identical cards as page structure.)
- Chips that are facts are `<li>` text, not buttons. If chips look tappable people will tap them.
- Photo date plates sit on a solid band under the picture, never on it.
- Solid word bands keep text off busy pictures; scrims are measured, not eyeballed.

## 5. Dialogs and sheets

- Open from a button; focus moves into the dialog (to its heading or first field); Escape and a visible Close (with text or `aria-label="Close"`) both close; focus returns to the opener.
- On phones a bottom sheet is a styled `<dialog>`; keep its action buttons visible above the keyboard (use `dvh` units for its max height, and test with a field focused).
- Do not open dialogs on page load. Do not stack dialogs.

## 6. Toasts and status

- Prefer inline status next to the thing that changed. Toasts are easy to miss and vanish before slow readers finish; if used, keep them until dismissed for anything important, and put them in a `role="status"` region.
- Copy buttons: change the button label to "Copied" for about 2 seconds and announce it via the status region.

## Sources

- WAI-ARIA Authoring Practices, Disclosure: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
- MDN, `<dialog>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
- Chrome for Developers, Declarative dialog and popover control: https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/declarative-dialog-popover-control
- Chrome for Developers, Search hidden content (`hidden=until-found`): https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/search-hidden-content
- W3C, Understanding 2.5.8 Target Size (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- Laws of UX, Doherty threshold: https://lawsofux.com/
- Deeper: design-skills plugin `interaction-design` (state machines, microinteractions, error prevention) and `design-systems` (component specs).
