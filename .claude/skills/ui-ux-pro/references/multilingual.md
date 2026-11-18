# Multilingual UX (English + an Indic language)

Written for English + Tamil; the same rules hold for Hindi, Malayalam, Telugu, Kannada, Arabic (with RTL additions).

## 1. Language is content, not a setting

- **Equivalent pages.** Every page exists in both languages with the same structure and the same facts. A Tamil reader should never fall into an English-only dead end on a key task (admissions, contact, fees).
- **Native writing, not machine output.** Machine translation is a draft for the native writer. Mark drafts in review mode and keep them out of production until approved.
- **The switch keeps you on the same page,** at the same section where possible, and remembers the choice (localStorage), without redirecting search engines or people who arrived on a specific language URL.

## 2. The language switch

- A text link in the target language's own script: `<a href="/ta/admissions" hreflang="ta" lang="ta">தமிழ்</a>`. Never a flag (flags are countries, not languages).
- Show both names when space allows ("English | தமிழ்"), the current one marked with `aria-current="true"` or plain text.
- Same position on every page, in the header on laptops and phones. Under about 360 px it may move to the top of the menu (tested, see ia-navigation.md §3).
- 48 px tap target.

## 3. Markup

- `<html lang="ta">` on Tamil pages, `lang="en"` on English pages (WCAG 3.1.1).
- `lang` on every run of the other language inside a page, including the language link itself and any English fallback text inside a Tamil page (WCAG 3.1.2). `ux-audit.cjs` flags Tamil, Devanagari and Arabic text with no matching `lang`.
- Arabic: `lang="ar" dir="rtl"` on the element; use logical CSS properties (`margin-inline-start`, `padding-inline`) so components mirror without extra rules.
- `hreflang` alternates in the `<head>` of each language version, plus `x-default`:

```html
<link rel="alternate" hreflang="en" href="https://example.org/admissions">
<link rel="alternate" hreflang="ta" href="https://example.org/ta/admissions">
<link rel="alternate" hreflang="x-default" href="https://example.org/admissions">
```

## 4. URL strategy on static hosting

| Option | Pros | Cons |
|---|---|---|
| **Folder per language** (`/ta/admissions`) | Crawlable, shareable, works with no JS, clean hreflang | Two HTML files per page (generate them from one source if you can) |
| Query string (`?lang=ta`) toggled by JS | One file per page | Search engines may see only the default language; first paint can flash English |
| JS-only switch with no URL change | Simplest | Not shareable, not indexable, breaks back button expectations |

Prefer folders for production. A JS dictionary (`data-i18n` keys) is fine for a prototype; if you keep it, apply the language before first paint (inline script in the head reading the stored choice) so English does not flash, and make the language visible in the URL so shared links open in the sender's language.

## 5. Typography per script

Tamil (tested values, see visual-system.md §5 and `examples/type-and-colour.html`):
- Headings ≈ 0.8× English size, line height 1.3; body same size as English, line height 1.7 to 1.8; minimum 15 px.
- No uppercase transforms, no letter-spacing, no italics; emphasis by weight.
- System Tamil fonts render well (Noto Sans Tamil on Android, Tamil Sangam MN on iOS, Nirmala UI on Windows); load a web display face only on Tamil pages, Tamil subset only.
- Restate `font-family` and `line-height` on the element that carries `lang`, not just the tokens (tested trap).

## 6. Layout for expansion

- Design for +30% (English drafts) to +50% (Tamil) text length. Buttons, chips and nav items wrap; nothing truncates with an ellipsis; no fixed heights on text containers.
- Test the longest language at the narrowest width (320 px) and at 200% text size.
- Navigation that fits in English may not fit in Tamil: let the header fold earlier for Tamil (Menu sooner), keeping the primary action visible.

## 7. Content details

- Numbers: Tamil text normally uses European digits (0–9); keep digits as digits in both languages so phone numbers, dates and fees stay copyable.
- Dates: write month names in the page language ("14 ஜூன் 2026"); use `Intl.DateTimeFormat('ta-IN', { dateStyle: 'long' })` and check the output with the native writer.
- Names of the institution and the board: keep the official form; add the Tamil form only if the client uses one officially.
- WhatsApp pre-fills, alt text, captions, error messages, document titles, the 404 page, share cards: all exist in both languages. The tested form writes the WhatsApp message in the reply language the parent picked.
- Mixed-language users: many parents read Tamil but type English (or Tanglish). Accept either in forms; never validate names against a Latin-only pattern.

## 8. QA

- [ ] Every page has `lang` on `<html>`; every other-language run has `lang` (`ux-audit.cjs` lang-parts check)
- [ ] Switch keeps the page; choice remembered; no English flash on load
- [ ] Longest strings fit at 320 px and 200% text
- [ ] hreflang alternates present and reciprocal
- [ ] Native writer signed off every string, including errors and alt text
- [ ] Screen reader switches voice on language changes (test one page with TalkBack set to Tamil)

## Sources

- W3C i18n, Declaring language in HTML: https://www.w3.org/International/questions/qa-html-language-declarations
- W3C i18n, Indicating the language of a link destination: https://www.w3.org/International/questions/qa-link-lang
- Google Search Central, Localized versions of your pages (hreflang): https://developers.google.com/search/docs/specialty/international/localized-versions
- W3C, Tamil Layout Requirements (2024 draft note): https://www.w3.org/TR/2024/DNOTE-ilreq-taml-20240702
- W3C, WCAG 2.2 quick reference (3.1.1, 3.1.2): https://www.w3.org/WAI/WCAG22/quickref/
- Google Fonts, Noto Sans Tamil: https://fonts.google.com/noto/specimen/Noto+Sans+Tamil
