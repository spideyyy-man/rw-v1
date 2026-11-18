@AGENTS.md

# Rightway Matriculation School website

A real school in Avaniyapuram, Madurai. Parents are the main audience: on a phone, in English or Tamil.
The tool set and the reasons behind it are in docs/claude-ecosystem/; read project-workflow.md before larger work.

## Versions in this folder
| Version | Path | Run | Port |
|---|---|---|---|
| v1 | repo root (src/) | Next.js 16 + React 19, GSAP (moved from Motion, Nov 2026) | `npx next dev -p 3000` |
| v2 | v2/ | static single page | `node .claude/skills/scroll-craft/scripts/serve.mjs --root v2 --port 4600` |
| v3 | v3/ | static, 16 pages | same server, `--root v3 --port 4700` |
| v4 | v4/ | static, real footage | same server, `--root v4 --port 4800` |
| v4 test copy | v4-stage/ | walk rebuild in progress | same server, `--root v4-stage --port 4810` |

## Tests (run against the live port after any change)
- v1: `npm run test:e2e` (Playwright, installed Chrome), plus `npx tsc --noEmit` and `npx eslint src e2e`
- v2: `node v2/lab/e2e.cjs --base http://localhost:4600`
- v3: `node v3/lab/e2e.cjs --base=http://localhost:4700/` and `node v3/lab/qa.cjs`
- v4 and v4 test copy: `node v4/lab/e2e.cjs --base=http://localhost:4800/` (or `4810`)

## One main tool per job
- Engineering method: mattpocock-skills (tdd, diagnosing-bugs, codebase-design, grilling) plus the built-in /code-review, /simplify, /security-review.
- Design: ui-ux-pro is primary. Taste comes from frontend-design and scroll-craft's taste.md. Use ui-ux-pro-max only as a data lookup; ui-ux-pro wins on conflict. design-skills (design-critique, accessibility-audit) are for critiques.
- Scroll story and motion: scroll-craft (plan), motion-scroll-pro (build, reduced motion). For React/Next.js use the official gsap-* skills, especially gsap-react and gsap-scrolltrigger. GSAP is the animation library for new work.
- SEO: seo-audit and schema.
- Planning: built-in plan mode. Memory: built-in auto-memory plus this file. Orchestration: the built-in Agent and Workflow tools.
- Browser checks: Playwright MCP, playwright-core (v2/node_modules), .claude/skills/ui-ux-pro/scripts/ux-audit.cjs.
- Do not add plugins that install hooks, status lines, proxies, background workers or second memory systems. docs/claude-ecosystem/conflict-analysis.md explains why.

## Owner decisions (8 Nov 2026)
- The school was founded in **2011**. Not 2008, not 2016.
- **GSAP** is the animation library for every React/Next.js version, v1 included.
- **SEO is on hold.** Don't spend work on canonicals, sitemaps, share cards or JSON-LD until the owner restarts it.

## Rules that always apply
- Real photographs of this school only. No stock or AI images of people. No children's names, and no faces as decoration.
- No invented facts, numbers, testimonials or awards. Hide unconfirmed content (`hidden`) and never write "coming soon".
- WCAG 2.2 AA. Text at least 14 px (Tamil 15 px), inputs 16 px. A designed reduced-motion version.
- Never edit a site the user may have open: build in a staging copy on another port, back up, then promote.
- Back up files before changing them. Do not commit or push unless asked.
