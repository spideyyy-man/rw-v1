# Information architecture and navigation

For institutional and service sites (schools, clinics, coaching centres, local services) where the visitor has a job to do and usually arrives on a phone.

## 1. Start from top tasks, not from the org chart

Every audience has three to five tasks that matter far more than the rest (NN/g, top tasks). Write them down before any sitemap. Ask the client, read their WhatsApp and phone enquiries if they will share them, and look at what parents actually ask at the gate.

Typical parent tasks for a K-12 school, in rough order:

| # | Task | What answers it | Where it must be reachable |
|---|---|---|---|
| 1 | Is there a seat for my child, in which class? | Admissions page, class finder, enquiry | Header (never folded), phone action bar, every end band |
| 2 | How do I contact them right now? | Call, WhatsApp, address + map, hours | Phone action bar, footer, Contact |
| 3 | Is it a good, safe school for my child? | Real photos with dates, board, years running, who runs it, facilities that exist | About, home, inner pages |
| 4 | What will my child learn, in what language, which board? | Curriculum / Academics | Main nav |
| 5 | What does it cost, what documents, what age rule? | Fees, documents, age rule | Admissions (hidden until the client supplies them) |

Current parents come second (notices, events, timings). Staff, alumni, vendors come last and live in the footer.

Equivalent lists: clinic (book or call, timings, doctors and qualifications, location, fees and insurance), services business (what you do, price range, proof, contact).

**Test it:** for each top task, count taps from the home page on a 360 px phone. Target: one tap to start tasks 1 and 2 from anywhere, two taps for 3 to 5.

## 2. Topic-and-task navigation, not audience navigation

Label sections by what they contain ("Admissions", "Classes", "Fees"), not by who you think the visitor is ("Parents", "Students"). NN/g's audience-based navigation research: people do not know which group to pick, groups overlap, and self-identifying adds a step. Use audience sections only when a group has genuinely separate content (for example "For current parents" holding circulars and the calendar), and then as secondary navigation, labelled "For ...".

## 3. Navigation patterns that work on phones and laptops

**Laptop:** keep top-level links visible. NN/g's hamburger study found hidden navigation was used about half as often on desktop and made tasks at least 39% slower. Five to seven top-level items, the primary action as a filled button at the right end.

**Phone:** show the brand, the one money action ("Admissions"), the language switch, and a labelled Menu button. NN/g: show four or fewer top-level items visibly on mobile, hide the rest, and back the menu with in-page links. Then add a bottom action bar for the contact tasks (see mobile-ergonomics.md).

**Priority rule:** the primary action never folds into the menu at any width. Language never hides behind a flag icon.

**Measure the header budget, do not guess it.** At 360 px wide with 16 px gutters there are 328 px for brand + language + action + Menu. The example in `examples/chrome.html` failed this at first (Menu clipped off-screen at 360 px and 66 px of sideways scroll at 320 px); the fix was a shorter brand line, icon + hidden "Menu" label under 480 px, and moving the language link into the menu only under 360 px. `test-examples.cjs` checks it.

**Menus:** a disclosure (`<button aria-expanded aria-controls>` toggling a list of links) is the right pattern for site navigation. Do not use `role="menu"`: that is for application menus and changes keyboard behaviour (WAI-ARIA APG, disclosure pattern). Escape closes and returns focus to the button. Mega menus are fine on desktop when they show the scope of each section (NN/g, mega menus work well).

**Sticky header:** small, opaque, partially persistent (hides on scroll down, returns on a small scroll up), never hides while it holds focus (NN/g sticky headers, WCAG 2.4.11). See `examples/chrome.html`.

**Current location:** `aria-current="page"` on the current page link in every nav copy (header, menu, footer); a visible style that is not colour alone (underline, weight).

## 4. Page templates for institutional sites

One inner-page template keeps a 14-page site coherent and cheap to maintain:

1. **Title band:** h1 that names the page plainly, one-sentence lede, up to two actions.
2. **Answer strip:** the three to five facts most people come for, as plain text chips (not buttons). Example for Contact: phone, email, hours.
3. **Sections:** each answers one question, heading phrased as the answer or the question ("Which class is right for my child?").
4. **Proof:** a real photo with its date plate, or a confirmed fact. Not a stock photo.
5. **End band:** the next step, with the same labels used everywhere ("Admissions enquiry", "Ask on WhatsApp").

Put the answer first (inverted pyramid, NN/g). A parent reading on a bus should get the answer from the first screen of every page.

## 5. Showcase layer and service layer

An experience site (a scroll walk, a film, a 3D world) is the showcase layer. The service layer is the plain, fast, findable set of answers. Rules that keep both:

- **Parity:** every fact shown inside the experience also exists as plain HTML text on an inner page or in a summary. Search engines, screen readers, Save data and Calm mode all read the service layer.
- **Exit at every point:** a "Skip the walk" link right after the skip-to-content link, the header and action bar always available, and the experience never traps scroll or focus.
- **No forced entry:** a visitor from Google landing on Admissions never has to pass through the experience.
- **Short when asked:** reduced motion, Save data, very short screens and slow connections get the still version automatically (see performance.md and scroll-craft for the motion side).

## 6. Search, footer, 404

- Site search is worth it on 10+ pages only if it covers the questions people ask (fees, timings, transport) and not just page titles. A client-side index of question-answer pairs works on static hosting with no server.
- The footer is the second navigation: address, map link, phone, WhatsApp, hours, all pages grouped, privacy notice, the date the information was last checked.
- A 404 page with the search box, the top tasks, and the phone number.

## 7. URLs and titles

- Short, readable, stable: `/admissions`, `/fees`, `/ta/admissions` for the Tamil copy (see multilingual.md).
- `<title>`: "Page · Organisation, Town". Unique per page. It is the link text in Google and the WhatsApp preview.
- Every page says which organisation it belongs to (NN/g university-site guideline 1: people land on inner pages from search).

## Sources

- NN/g, Top tasks: https://www.nngroup.com/articles/top-tasks/
- NN/g, Audience-based navigation: https://www.nngroup.com/articles/audience-based-navigation/
- NN/g, Hamburger menus and hidden navigation hurt UX metrics (2016): https://www.nngroup.com/articles/hamburger-menus/
- NN/g, Sticky headers (2021): https://www.nngroup.com/articles/sticky-headers/
- NN/g, Mega menus work well: https://www.nngroup.com/articles/mega-menus-work-well/
- NN/g, Menu design checklist: https://www.nngroup.com/articles/menu-design/
- NN/g, University websites (prospective students and parents): https://www.nngroup.com/articles/university-sites/
- NN/g, Inverted pyramid: https://www.nngroup.com/articles/inverted-pyramid/
- WAI-ARIA APG, Disclosure pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
- Deeper: design-skills plugin `design-critique` (IA evaluation) and `journey-mapping` (task flows).
