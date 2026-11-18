# Content design and microcopy

Most visitors scan, many read in a second language, some read aloud to a grandparent. Write for that reader.

## 1. The facts register comes first

Before writing a line, list every fact the site may state, with its source and status:

| Fact | Status | Source | Where used |
|---|---|---|---|
| Founded 2016 | Confirmed | Client, 3 Nov | About, footer |
| 300+ students | Confirmed | Client | About chip |
| Fees | Not supplied | | Hidden until supplied |

Rules:
- **Confirmed facts only.** No invented numbers, staff, results, testimonials, dates or facilities. "No number, no counter."
- **Unconfirmed items are hidden, not hedged.** Never "coming soon" or "to be confirmed" on the public site. Keep them in the markup with `hidden` and a note for review mode (the Rightway pattern: `hidden data-supply="what the client must send"`), so the page is complete the day the fact arrives.
- **Old footage is dated, not passed off as today.** A photo plate says what and when ("Silambam practice · 2022–23").
- **Claims in old material are questions, not copy.** If a 2023 film says "fully equipped lab", ask whether it is still true before it goes on the site.

## 2. Plain language

- Short sentences, mostly under 20 words. One idea each. Active voice: "The office replies on WhatsApp", not "Replies will be sent".
- Everyday words: "fees", not "fee structure"; "start date", not "commencement". GOV.UK writes for a reading age of about 9 because it is faster for everyone, including experts.
- Front-load: the word people scan for comes first in headings, links and list items ("Fees for 2026–27", not "Information about our fees").
- Numbers as digits, with units: "8:50 AM to 4:10 PM", "LKG to Class X".
- Indian formats: `+91 77080 50500` (space after the first five digits), dates as `14 June 2026` (no ambiguity between 6/14 and 14/6), money as `₹45,000` with Indian grouping (`₹1,20,000`) via `Intl.NumberFormat('en-IN')`.
- Filler words that make copy sound machine-made: world-class, holistic, state-of-the-art, nurturing excellence, elevate, seamless, unlock, journey (unless it is literal). Replace with the specific thing.

## 3. Headings and page structure

- One h1 per page that names it plainly ("Admissions"), headings in order, no skipped levels.
- Section headings as answers or as the visitor's question: "Classes from LKG to Class X", "Which class is right for my child?"
- Lists for anything with three or more parallel items. Tables for anything compared across two dimensions (fees by class).
- Inverted pyramid: answer, then detail, then background.

## 4. Microcopy patterns

| Element | Rule | Good | Avoid |
|---|---|---|---|
| Primary button | Verb + object, 1 to 3 words, fits one line on desktop | Admissions enquiry · Ask on WhatsApp · Get directions | Submit · Click here · Learn more |
| Link | Says where it goes, out of context | Fees for 2026–27 | Read more · Here |
| Label | Noun phrase, visible, above the field | Mobile number | Placeholder-only labels |
| Hint | Format and why, under the label | We reply on this number. For example, 98765 43210 | Please enter a valid phone |
| Optional field | Mark optional, not required | Child's date of birth (optional) | Asterisks everywhere |
| Error | What is wrong + how to fix, specific, calm | Enter a 10-digit mobile number, like 98765 43210 | Invalid input · Error 422 |
| Success | What happened + what happens next | Your message is ready in WhatsApp. Press send to reach the office. | Success! |
| Empty / not yet | Say what will be there and offer the alternative | (Hide the section until the content exists) | Coming soon |
| Confirmation of a risky action | Name the action on the button | Delete this enquiry | OK / Cancel |

Error messages follow NN/g's guidelines: close to the field, plain words, specific, constructive, no blame, no humour, and keep what the person typed. GOV.UK's validation pattern gives the wording forms: "Enter your name", "Date of birth must be a real date", "Date of birth must be in the past".

## 5. Voice for institutions

- Warm and plain beats grand. A parent trusts "Classes start at 8:50 AM" more than "A legacy of excellence".
- Speak as "we" (the school) to "you" (the parent). Use "your child".
- Faith, culture and community content: describe what happens, factually, and let the client's adviser approve the words. Audio and recitation only on request (opt-in), never autoplay.
- Children's privacy in copy: no child names, no class-and-face combinations, no "our topper Priya". Achievements named by event and year only once the client confirms them.

## 6. Alt text and captions

- Alt says what the picture shows that matters here, not "image of". "Girls read the Qur'an together in a classroom." Decorative pictures get `alt=""`.
- When a picture carries a date plate, the plate is part of the accessible name ("..., 2022–23").
- Video needs captions in each site language and a short text description of what happens.

## 7. Copy QA

- Read every page aloud once. If you stumble, rewrite.
- Search the site for each banned word and each unconfirmed fact.
- Check every number against the facts register.
- Check button labels across pages for one-label-per-intent.
- Native speaker review for every translated string (see multilingual.md).

## Sources

- GOV.UK Service Manual, Writing for user interfaces: https://www.gov.uk/service-manual/design/writing-for-user-interfaces
- GOV.UK Design System, Validation and error messages: https://design-system.service.gov.uk/patterns/validation/
- NN/g, Error-message guidelines (2023): https://www.nngroup.com/articles/error-message-guidelines/
- NN/g, F-shaped reading pattern: https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/
- NN/g, Inverted pyramid: https://www.nngroup.com/articles/inverted-pyramid/
- NN/g, Placeholders in form fields are harmful: https://www.nngroup.com/articles/form-design-placeholders/
- Deeper: design-skills plugin `ux-writing` (voice and tone, error patterns, readability benchmarks).
