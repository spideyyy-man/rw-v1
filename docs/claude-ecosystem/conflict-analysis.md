# Overlaps, conflicts and the chosen hierarchy

## One main tool per job
| Job | Primary | Helpers | Not used, and why |
|---|---|---|---|
| Engineering method | mattpocock-skills (tdd, diagnosing-bugs, codebase-design, grilling) + built-in /code-review, /simplify, /security-review | /code-review for diffs | Superpowers and GSD Core inject their own mandatory process on every task; ECC and GStack bundle a whole second method |
| Design workflow | ui-ux-pro | frontend-design (taste), scroll-craft taste.md, design-critique / accessibility-audit, ui-ux-pro-max (data lookup) | Impeccable and Taste add hooks and their own critique loops; the full UI UX Pro Max plugin adds 7 broad-trigger skills |
| Scroll story and motion | scroll-craft (plan) → gsap-react + gsap-scrolltrigger (Next.js build); motion-scroll-pro (static versions, reduced motion) | gsap-performance, gsap-timeline | Motion AI kit (second animation library), Three.js skills |
| Task planning | Built-in plan mode (+ `grilling` to test a plan) | docs/ and REQUESTS.md files per version | Planning with Files, GSD `.planning/`, OMC modes |
| Project memory | Built-in auto-memory + `CLAUDE.md` + these docs | Each version's CONTRACT.md / README.md | Claude-Mem, Serena memories, ECC instincts, GStack gbrain: each would be a second source of truth |
| Orchestration | Built-in Agent tool + Workflow tool + worktree isolation | n/a | Oh My ClaudeCode, GStack, wshobson agents, ECC agents |
| SEO | seo-audit + schema | showcase-site (share cards) | claude-seo (hooks, installers), Open SEO (paid, post-launch) |
| Browser testing | playwright-core scripts (ux-audit.cjs, lab/qa.cjs) + Playwright MCP | @playwright/test when the suite is written | playwright-cli (a second browser tool), anthropics webapp-testing (Python, "don't read the source") |

## Overlaps that remain, and how to handle them
- **ui-ux-pro vs ui-ux-pro-max vs design-skills vs frontend-design.** ui-ux-pro decides: it carries the school-specific rules (facts register, children's privacy, Tamil, WhatsApp). ui-ux-pro-max is only for looking up data; its own "design system" output proposed a generic indigo claymorphism style for the school, so never take its recommendation as a decision. frontend-design is for taste on new UI; design-critique is for structured critiques.
- **Static skills vs Next.js.** scroll-craft, motion-scroll-pro and ui-ux-pro were written for static HTML/CSS/JS. Their design rules apply to Next.js; their code patterns don't. For React code, follow gsap-react (useGSAP, scoped cleanup, SSR-safe).
- **Motion vs GSAP in v1. Decided 8 Nov 2026:** v1 moves to GSAP. Motion is being removed so the app has one animation library and one reduced-motion path.
- **Duplicate names already on disk.** Built-in skills are synced once per claude.ai account (two accounts on this machine), and `metrics-review` is in two plugins. Claude Code only loads the signed-in account's set, and plugin skills are namespaced, so these don't collide.
- **Playwright MCP from two places.** The other claude.ai account syncs a Playwright plugin. If you sign back in to that account, you may see two Playwright servers. Disable one with `/mcp`.

## Why "install everything" was refused
- About 20 of the candidates register hooks on SessionStart, every prompt, every tool call or Stop. Several hooks can block Claude from finishing.
- Six send telemetry by default.
- Three proxy or record all traffic, including the database passwords currently saved in global settings.
- Several write into `~/.claude/CLAUDE.md` or `settings.json`, which changes every project on this machine (including Hyatt ERP).

Stacked together, they give conflicting instructions for the same task and make every session slower and harder to trust.
