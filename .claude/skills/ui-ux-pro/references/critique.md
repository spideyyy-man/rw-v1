# Heuristic critique

Use this to review a page or flow before showing it to the client, and to review someone else's site when pitching. The output is a short, ranked list of findings with evidence, not opinions. For a full structured evaluation (excise audits, posture analysis, IA tree tests) use the design-skills plugin `design-critique` skill.

## 1. Method (one reviewer, about an hour per template)

1. **Fix the scenario.** Persona + device + task, written down: "A mother in Avaniyapuram, on a 360 px Android phone, Tamil preferred, wants to know if there is a UKG seat and how to ask." Run each top task (ia-navigation.md §1).
2. **Run the machine pass first:** `node scripts/ux-audit.cjs <urls> --throttle`. It removes the mechanical issues from the discussion.
3. **Walk each task twice:** once fast as the persona (first impressions, the five-second test: what is this, who is it for, what do I do?), once slowly against the heuristics below.
4. **Screenshot every finding** at the viewport where it happens.
5. **Rate severity** (Nielsen's scale) and rank.
6. **Write each finding** as: where · what happens · which principle · severity · fix. One line each where possible.

Severity:

| 0 | Not a problem |
|---|---|
| 1 | Cosmetic: fix if time allows |
| 2 | Minor: slows people down |
| 3 | Major: some people fail or give up; fix before launch |
| 4 | Catastrophe: blocks a top task, breaks trust, or fails WCAG A/AA on a key path |

## 2. Nielsen's 10 heuristics, applied to institutional sites

| # | Heuristic | What to look for here |
|---|---|---|
| 1 | Visibility of system status | Current page marked; form sending/sent/failed states; the walk or scene shows where you are and how much is left |
| 2 | Match the real world | Parents' words ("fees", "which class", "school timings"), not internal terms ("Primary Wing", "Admission Cell"); dates and money in local formats |
| 3 | User control and freedom | Skip the walk/intro; Escape closes; back button works; Calm mode; errors keep typed data |
| 4 | Consistency and standards | One label per action site-wide; header, footer, action bar identical on every page; links look like links (Jakob's law: people expect your site to work like the others) |
| 5 | Error prevention | Generous input (phone formats), date boxes that reject impossible dates gently, confirmation before anything irreversible |
| 6 | Recognition over recall | Class options listed, not typed; facts repeated where needed (hours on Contact and Admissions); recently chosen language remembered |
| 7 | Flexibility and efficiency | Action bar shortcuts; WhatsApp pre-fill; search for FAQs; direct links into sections |
| 8 | Aesthetic and minimalist design | Every element serves a top task or trust; no decoration that pushes the action below the first screen; no filler copy |
| 9 | Recognise, diagnose, recover from errors | Plain, specific messages with a fix and another route (call) |
| 10 | Help and documentation | FAQ answers the real questions; contact options visible on every page (WCAG 3.2.6) |

## 3. UX laws as review questions

| Law | Question to ask of the page |
|---|---|
| Hick's law | How many choices compete at the decision point? Cut the menu, keep one primary action |
| Fitts's law | Are the frequent targets big and close to the thumb? Is the submit button far from the last field? |
| Jakob's law | Does anything work differently from every other site (scroll hijack, custom cursor, hidden nav)? Is it worth the learning cost, and is there an escape? |
| Miller's law / chunking | Are long lists grouped (classes by stage, facts in chips)? Treat "7 ± 2" as a hint to chunk, not a rule to count |
| Von Restorff | Is the one thing that stands out the thing that matters (the primary action)? |
| Serial position | Are the most important nav items first and last? |
| Peak-end rule | What is the most intense moment, and how does the visit end? The end band and the form success screen are part of the experience |
| Goal-gradient | Is progress visible in multi-step flows, and are actions repeated near the end? |
| Doherty threshold | Does every tap respond within about 400 ms (INP ≤ 200 ms)? |
| Aesthetic-usability effect | Is polish hiding a usability problem in testing? Watch what people do, not what they say |
| Tesler's law | Is complexity moved to the office (e.g. "send the date of birth, we tell you the class") rather than to the parent? |
| Postel's law | Does input accept what people actually type? |

## 4. The showcase vs service check

For experience-led sites (scroll walks, films, 3D), add these:

- Can a parent reach Admissions and Contact in one tap from any moment of the experience?
- Is there a skip, and does Calm / reduced motion give a complete, good-looking still version?
- Does the experience carry the facts, or only mood? Every fact also in plain HTML (parity)?
- First screen on a 360 px phone: name, place, primary action visible?
- Throttled phone: does the experience delay the first useful paint?
- Would a jury score Usability (30% at Awwwards) as highly as Design? (Jury criteria and polish: `showcase-site` skill.)

## 5. Writing it up

```
## Admissions page · phone 360 px · Tamil
1. [4] Enquiry submit is hidden under the action bar when the keyboard opens. Breaks 2.4.11 and the main task. Fix: hide the bar while a field has focus; scroll-padding-bottom.
2. [3] "Submit" button. Says nothing about WhatsApp opening. Heuristic 1, 2. Fix: "Send on WhatsApp".
3. [2] Fee question has no answer and no route. Heuristic 10. Fix: "The office shares the fee list on WhatsApp" + button, until fees are supplied.
```

Lead with the top three. Pair each problem with a fix and, where possible, a screenshot. Mention what works too: it tells the client what to keep.

## Sources

- NN/g, 10 usability heuristics (updated January 2024): https://www.nngroup.com/articles/ten-usability-heuristics/
- NN/g, How to conduct a heuristic evaluation: https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/
- Laws of UX: https://lawsofux.com/
- Awwwards evaluation system: https://www.awwwards.com/about-evaluation/
- Deeper: design-skills plugin `design-critique` (structured critiques and templates), `ux-research` (usability tests with 5 parents).
