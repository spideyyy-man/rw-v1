# Accessibility: WCAG 2.2 AA in practice

WCAG 2.2 became a W3C Recommendation on 5 October 2023 and was approved as the international standard ISO/IEC 40500:2025 in October 2025. It removes 4.1.1 Parsing and adds nine criteria, six of them at A or AA. Target: Level AA on every page and every state (default, error, menu open, Tamil, 200% text, reduced motion).

For a full audit report with severity and remediation, use the design-skills plugin `accessibility-audit` skill. This file is the build-time checklist.

## 1. The six new A/AA criteria, and how to meet them on a static site

| SC | Level | What it asks | How | Tested here |
|---|---|---|---|---|
| 2.4.11 Focus Not Obscured (Minimum) | AA | A focused element is not entirely hidden by author content (sticky headers, bars, cookie banners) | `scroll-padding-top/bottom` equal to sticky layers; header never hides while it holds focus; action bar hides while typing | Yes: 0 fully hidden; 2 hidden when scroll-padding removed |
| 2.5.7 Dragging Movements | AA | Anything done by dragging also works with single taps/clicks | Buttons beside carousels and sliders; no drag-only reordering | |
| 2.5.8 Target Size (Minimum) | AA | Targets at least 24 × 24 CSS px, or spaced so a 24 px circle around each does not overlap another; inline text links exempt | Design floor 44 to 48 px | Yes, `ux-audit.cjs` target-24 |
| 3.2.6 Consistent Help | A | Help (phone, WhatsApp, contact page link, chat) appears in the same relative order on every page | Shared header/footer/action-bar partials | Structural |
| 3.3.7 Redundant Entry | A | Do not make people re-enter information they already gave in the same process | Carry the class-finder date into the form; keep drafts | Yes, `?dob=` prefill |
| 3.3.8 Accessible Authentication (Minimum) | AA | Log-ins need no memory or puzzle test (allow paste, password managers, passkeys) | Usually not relevant to a school brochure site; relevant to parent portals | |

AAA additions worth meeting cheaply: 2.4.13 Focus Appearance (focus indicator at least 2 px thick around the element and 3:1 between focused and unfocused states). The example ring is 3 px at 5.5:1.

## 2. The A and AA criteria that most often fail on marketing sites

| Area | SC | Check |
|---|---|---|
| Text alternatives | 1.1.1 | Every meaningful image has alt; decorative `alt=""`; video has captions (1.2.2) and a description |
| Structure | 1.3.1 | One h1, ordered headings, lists as lists, tables with headers, form labels, landmarks |
| Input purpose | 1.3.5 | `autocomplete` tokens on personal-data fields |
| Colour only | 1.4.1 | Errors, current page, required fields not signalled by colour alone |
| Contrast | 1.4.3, 1.4.11 | 4.5:1 text, 3:1 large text, 3:1 UI parts and focus |
| Resize, reflow | 1.4.4, 1.4.10 | 200% text without loss; 320 px width without sideways scroll; pinch zoom never blocked |
| Text spacing | 1.4.12 | Line height 1.5, letter 0.12 em, word 0.16 em, paragraph 2 em: no clipping (`ux-audit.cjs` applies these) |
| Hover/focus content | 1.4.13 | Tooltips and pop-ups dismissible, hoverable, persistent |
| Keyboard | 2.1.1, 2.1.2 | Everything works by keyboard; no traps (dialogs release focus on close) |
| Motion | 2.2.2, 2.3.3* | Nothing moves, blinks or auto-updates for more than 5 s without a pause; reduced-motion respected (*2.3.3 is AAA but expected; the `motion-scroll-pro` skill covers the Calm version) |
| Bypass | 2.4.1 | Skip link first; a second skip past any long experience (e.g. "Skip the walk") |
| Titles, order, purpose | 2.4.2, 2.4.3, 2.4.4 | Unique titles; focus order follows reading order; link text makes sense alone |
| Focus visible | 2.4.7 | A visible ring on every focusable element |
| Pointer | 2.5.3 | Visible label text is part of the accessible name (voice users say what they see) |
| Language | 3.1.1, 3.1.2 | `lang` on html and on every other-language run |
| Predictable | 3.2.1, 3.2.2 | No surprise navigation on focus or on input change |
| Errors | 3.3.1, 3.3.3 | Errors identified in text with a fix (see forms.md) |
| Name, role, value | 4.1.2 | Custom controls expose state (`aria-expanded`, `aria-pressed`, `aria-current`) |
| Status | 4.1.3 | Success/failure/busy announced via `role="status"` or focus |

## 3. Patterns that cover many criteria at once

- Native elements first (button, a, details, dialog, select, fieldset/legend). See components-states.md.
- A shared chrome partial (header, menu, action bar, footer) pasted verbatim on every page: consistent navigation (3.2.3), consistent identification (3.2.4), consistent help (3.2.6) for free.
- One focus style from a token, `:focus-visible`, offset, re-coloured on dark bands.
- `prefers-reduced-motion: reduce` handled globally (tokens.css) plus a visible "Calm" toggle when the site has heavy motion.
- Visually hidden text class (`.sr-only` using `clip-path: inset(50%)`) for icon-only buttons and extra context.

## 4. Testing routine (about 30 minutes per template)

1. `node scripts/ux-audit.cjs <urls> --throttle` and fix every FAIL.
2. Keyboard only: Tab through the whole page. Is focus always visible, never hidden under a bar, in reading order? Do Escape and Enter do what you expect in menus and dialogs?
3. Zoom the browser to 200% and 400% (at 1280 px wide, 400% = 320 px): nothing lost, no sideways scroll.
4. Phone OS text size to the largest setting: text grows, nothing clips.
5. Screen reader, one pass: TalkBack on Android (most Indian visitors) or NVDA on Windows. Listen to the header, one form error, one dialog, the language switch.
6. Reduced motion on: nothing moves on its own, content still makes sense.
7. Read the contrast report on any text over images.

Automated tools catch only part: in GDS's 2017 test the best tool found about 40% of the barriers planted in a test page. Steps 2 to 7 are not optional.

## 5. Accessibility statement

Publish one page: the standard targeted (WCAG 2.2 AA), known gaps with dates to fix, how to report a problem (phone, WhatsApp, email), and the date of the last check. It is also a trust signal and a selling point for the next client.

## Sources

- W3C, What's new in WCAG 2.2: https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- W3C, WCAG 2.2 approved as ISO/IEC 40500:2025 (21 Oct 2025): https://www.w3.org/WAI/news/2025-10-21/wcag22-iso
- W3C, How to Meet WCAG 2.2 (quick reference): https://www.w3.org/WAI/WCAG22/quickref/
- W3C Understanding pages: 2.4.11 https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html · 2.5.8 https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html · 3.2.6 https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html · 3.3.7 https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html · 2.5.7 https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
- W3C WAI, Forms tutorial: https://www.w3.org/WAI/tutorials/forms/
- GDS accessibility blog, testing tools on the world's least-accessible webpage (2017): https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/
- Deeper: design-skills plugin `accessibility-audit` (full audits, severity, report templates); `motion-scroll-pro` (reduced-motion design).
