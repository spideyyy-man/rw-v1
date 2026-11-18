---
name: ui-ux-pro
description: >
  Professional UI/UX for marketing and institutional websites (schools, clinics,
  local services) built as static HTML/CSS/vanilla JS: navigation and IA for
  parents and mixed audiences, conversion paths (enquiry form, WhatsApp, call,
  visit), microcopy, grids, spacing, type scales including Tamil and other Indic
  scripts, colour contrast, design tokens, component states, mobile forms and
  thumb-zone action bars, trust signals without invented facts, multilingual UX,
  WCAG 2.2 AA, Core Web Vitals, heuristic critique and pre-launch UX QA. Use when
  building, reviewing or fixing any page of such a site: "UX/UI", "usability",
  "make it professional", "navigation", "form", "enquiry", "CTA", "WhatsApp
  button", "accessibility/WCAG", "contrast", "bilingual/Tamil", "mobile layout",
  "page speed", "audit", "critique", "QA before launch".
---

# ui-ux-pro

A school or clinic website has two layers. The **showcase layer** is what makes people remember it (a scroll walk, real footage, a signature move). The **service layer** is what makes it work: a parent on a cheap Android phone finds the answer and makes contact in one or two taps, in their language, with nothing invented. This skill builds and checks the service layer to a professional standard, so the showcase can be bold without costing a single enquiry.

**Related skills (use them, do not redo them here):**
- `scroll-craft`: the scroll story, page grammar, signature move, and the taste floor in `scroll-craft/references/taste.md` (spacing feel, type voice, colour traps, the refuse list). Read taste.md before styling.
- `motion-scroll-pro`: animation, scroll effects, page transitions, the reduced-motion Calm version, motion performance.
- `showcase-site`: award criteria, polish (share cards, 404, favicons), case study and pitch.
- design-skills plugin, for depth: `accessibility-audit` (full WCAG audits), `design-critique` (structured critiques), `ux-writing` (voice, microcopy), `design-systems` (token governance), `interaction-design` (states, microinteractions), `ux-research` (testing with real parents), `journey-mapping`, `ux-strategy`.

## Ground rules

These come first because breaking any of them makes a polished site untrustworthy:

1. **Confirmed facts only.** Keep a facts register (content-microcopy.md §1). Unconfirmed items stay in the markup, `hidden`, until confirmed; the public page never says "coming soon".
2. **Real pictures of this organisation only,** dated when not current. No stock, no AI images of people.
3. **Children's privacy:** no names, no faces as decoration, no faces on share cards, consent on file.
4. **Phone first:** design and check at 360 × 740 before 1366 × 768.
5. **WCAG 2.2 AA** on every page and state, in every language.
6. **Fast on a cheap phone on 4G:** LCP ≤ 2.5 s throttled, CLS ≤ 0.1.
7. **Every language is a full site,** written by a native speaker.
8. **Static hosting:** everything works with plain files; JavaScript enhances.

## The work, in order

Each step ends on a check you can see. Do not move on until it holds.

### 1. Audiences and top tasks
List each audience (parents first, then current parents, then everyone else) and their three to five top tasks. Read [ia-navigation.md §1](references/ia-navigation.md).
**Done when:** a table of top tasks exists, each with where it is answered and the tap count from the home page on a phone (target: one tap to start enquiry and contact, two for the rest).

### 2. Structure and navigation
Topic-and-task labels, visible nav on laptops, brand + language + primary action + labelled Menu on phones, a phone action bar, one inner-page template (title band, answer strip, sections, proof, end band). Read [ia-navigation.md](references/ia-navigation.md).
**Done when:** the sitemap and labels are written, and the header fits 360 px and 320 px with no sideways scroll (measured, not guessed).

### 3. Conversion paths
Rank the routes the client's people really use (WhatsApp, call, visit, form, email). Fix one label per intent and use it everywhere. Read [conversion.md](references/conversion.md).
**Done when:** each route has its label, its link format (`tel:+91…`, `https://wa.me/<digits>?text=…`), and a place on every page.

### 4. Content and microcopy
Facts register, answer-first headings, plain language, button and error wording. Read [content-microcopy.md](references/content-microcopy.md).
**Done when:** every number on the site traces to the register, and no button says "Submit", "Click here" or "Learn more".

### 5. Visual system
Three-tier tokens, 4 px spacing, fluid type steps (rem + vw), a script partner for each role, colour roles with measured pairs. Start from [examples/tokens.css](examples/tokens.css). Read [visual-system.md](references/visual-system.md) and scroll-craft's taste.md.
**Done when:** `node scripts/contrast.cjs --css <your tokens.css> --pair ink:canvas …` passes for every text/ground pair the site uses.

### 6. Components and states
Native elements first. Fill the state matrix (default, hover, focus-visible, active, current, disabled, busy, error, success, empty) for each component. Read [components-states.md](references/components-states.md).
**Done when:** every interactive component has every applicable state styled and reachable by keyboard.

### 7. Forms
Copy [examples/enquiry-form.html](examples/enquiry-form.html) and change the fields. Read [forms.md](references/forms.md) for keyboards, autofill, validation timing, the error summary, the WhatsApp handoff or POST route, and the privacy line.
**Done when:** the form's checks in `examples/test-examples.cjs` (adapted to your fields) pass, and the office has received a test enquiry.

### 8. Mobile ergonomics
Action bar in the thumb zone, safe-area insets, `scroll-padding` for sticky layers, 48 px targets, the bar hides while typing. Copy [examples/chrome.html](examples/chrome.html). Read [mobile-ergonomics.md](references/mobile-ergonomics.md).
**Done when:** a Tab pass finds no focus stop fully hidden under the header or bar (the audit checks it), and a real Android phone with the keyboard open can complete the form.

### 9. Trust
Who runs it, since when, where, real dated pictures, process and policies up front, links to real channels. Read [trust.md](references/trust.md).
**Done when:** the first two screens of the home page answer what, where, since when and for whom, using confirmed facts only.

### 10. Languages
Equivalent pages, switch in the language's own script, `lang` on every run, script-specific type, room for +50% text. Read [multilingual.md](references/multilingual.md).
**Done when:** every page passes the audit's `lang-parts` check and the longest language fits at 320 px.

### 11. Accessibility
WCAG 2.2 AA including the six new A/AA criteria (2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8). Read [accessibility.md](references/accessibility.md).
**Done when:** the audit shows zero FAIL and the manual routine in accessibility.md §4 is done.

### 12. Performance
Hero in the HTML with `fetchpriority="high"`, reserved boxes, light fonts, deferred JS, prefetch for likely next pages. Read [performance.md](references/performance.md).
**Done when:** throttled phone LCP ≤ 2.5 s and CLS ≤ 0.1 on every template.

### 13. Critique, then QA
Run a heuristic critique ([critique.md](references/critique.md)) with a written scenario, rank findings by severity, fix the 3s and 4s. Then work through [qa-checklist.md](references/qa-checklist.md).
**Done when:** every checklist line is ticked with evidence, or listed as not tested with a reason.

## Tools in this skill

| Tool | What it does | Command |
|---|---|---|
| `scripts/ux-audit.cjs` | Loads pages at 360 and 1366 px in Chrome and reports FAIL/WARN/INFO: lang and other-script runs without `lang`, headings, landmarks, skip link, alt, image sizes, lazy hero, link names and vague links, `tel:`/`wa.me` formats, targets under 24 px (and 44 px on phone), labels, autocomplete, input font size, text contrast, small text, LCP, CLS, bytes by type, reflow at 320 px, focus visibility, focus hidden under sticky layers, text-spacing clipping, console errors, infinite animations under reduced motion | `node scripts/ux-audit.cjs <url>... [--throttle] [--budget-kb 1000] [--out dir] [--json]` |
| `scripts/contrast.cjs` | WCAG contrast for pairs, or for token pairs read from a CSS file | `node scripts/contrast.cjs "#4A5260" "#FBF8F2"` |
| `scripts/pw.cjs` | Finds playwright-core and Chrome without installing anything | required by the others |
| `examples/` | Tested patterns: tokens, site chrome, enquiry form, type and colour, a negative-control bad page | `node examples/test-examples.cjs` (32 checks) |

The audit is a fast first pass, not a conformance claim. In GDS's 2017 test the best automated tool found about 40% of planted barriers; the manual checks find the rest. Always open the screenshots it writes.

## Quick rules

| Do | Because |
|---|---|
| Keep the primary action visible in the header at every width | It is the reason the site exists; NN/g found hidden navigation used about half as often on desktop |
| Label icons with words (Call, WhatsApp, Directions, Enquire) | Icons alone are guessed wrong |
| Put labels above fields, hints under labels, errors before the input | Read in that order by eyes and screen readers |
| Accept phone numbers with spaces, dashes, +91 or 0 | Postel's law; fewer false errors |
| Use three numeric boxes for a child's date of birth, `autocomplete="off"` | Fast to type; `bday` tokens would insert the parent's birthday |
| Set `scroll-padding-top/bottom` to the sticky layers' height | Browsers then scroll focused items clear of them (WCAG 2.4.11; verified) |
| Restate `font-family` and `line-height` on the element that carries `lang` | Changing a token does not re-style inherited text (verified trap) |
| Ship the hero `<img>` in the HTML | A JS-inserted hero measured 4.3 to 7.0 s LCP on a throttled phone |
| Write the language switch in its own script, never a flag | Flags are countries; the reader looks for their script |
| Hide unconfirmed content with `hidden` until the client confirms | Trust; the page is complete the day the fact arrives |

## Report

When you finish a build or review, report briefly: the top tasks and tap counts; the audit summary per page (FAIL count, LCP, CLS, weight); the critique's top findings with severity and what you fixed; what you checked by hand; what you could not check (real phones, iOS, screen readers, WhatsApp delivery); and any facts still waiting on the client.
