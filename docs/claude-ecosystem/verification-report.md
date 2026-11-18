# Verification report: 8 Nov 2026

These are the checks that were actually run, with their results. "Installed" means the files or config are in place. "Configured" means paths and settings are adjusted for this machine. "Operational" means it was shown working.

| Component | Installed | Configured | Operational | Evidence |
|---|---|---|---|---|
| schema skill | Yes | Yes (unchanged copy) | Yes | Listed live by Claude Code right after the copy; found by a fresh headless session |
| seo-audit skill | Yes | Yes (unchanged copy) | Yes | Same as schema |
| ui-ux-pro-max skill | Yes | Yes (absolute script path, subordinate description) | Yes | `search.py … --design-system -p Rightway` and `--stack nextjs` ran, exit 0, wrote no files; found by a fresh session |
| Playwright MCP (`@playwright/mcp@0.0.84`) | Yes (`.mcp.json`) | Yes (pinned, project scope) | **Pending your approval** | `claude mcp list` → "Pending approval". `npx -y @playwright/mcp@0.0.84 --help` ran (exit 0) |
| CLAUDE.md (project) | Yes | Yes (imports AGENTS.md) | Yes | A fresh `claude -p` session named ui-ux-pro as the primary design workflow and plan mode as the primary planner |
| Existing project skills (ui-ux-pro, scroll-craft, motion-scroll-pro, showcase-site) | Existing | Unchanged | Yes | `diff -rq` against the backup: only the 3 new folders differ |
| GSAP skills, frontend-design, design-skills, mattpocock-skills | Existing | Unchanged | Yes | All found by the skill parser; `claude plugin list`: all enabled or loaded |

## Tests run
1. **Skill discovery.**
   - Claude Code's own skill list showed schema, seo-audit and ui-ux-pro-max as soon as they were copied.
   - A separate headless session (`claude -p --model haiku`) listed schema, seo-audit, ui-ux-pro-max, ui-ux-pro, scroll-craft and gsap-react.
2. **Skill files are readable.**
   - A Node script parsed all 150 SKILL.md files: project 7, user 61, frontend-design plugin 1, synced plugins 81.
   - There were 0 frontmatter errors, and every file has `name` and `description`.
3. **No duplicate installs.**
   - The new skills' names are unique.
   - The duplicate names found were already there before this setup. They are built-in skills synced once per claude.ai account (two accounts), and `metrics-review` in two namespaced plugins.
   - mattpocock-skills and GSAP were not installed a second time.
4. **No broken plugin or MCP configuration.**
   - `claude plugin list`: frontend-design enabled; design-skills, mattpocock-skills, lean-pm-skills and product-management loaded.
   - `claude mcp list`: the claude.ai connectors are connected as before. The product-management connectors show "needs authentication", as before, because they need sign-in. The new playwright server is pending approval.
5. **Global configuration intact.** `~/.claude/settings.json`, `installed_plugins.json` and `known_marketplaces.json` are byte-identical to the backup in `~/.claude/backups/20261108-pre-ecosystem/`. No hooks, status line or marketplace was added.
6. **Existing projects intact.**
   - All five local sites still answer 200: v1 :3000, v2 :4600, v3 :4700, v4 :4800, v4-stage :4810.
   - No file in src/, v2/, v3/, v4/ or v4-stage/ was touched by this setup.
   - The new files in D:\RW are `CLAUDE.md`, `.mcp.json`, `docs/claude-ecosystem/*` and three folders in `.claude/skills/`.
7. **Core workflows reachable.**
   - Design: ui-ux-pro, frontend-design, design-critique, accessibility-audit.
   - Coding: tdd, diagnosing-bugs, code-review, /code-review, /simplify.
   - Planning: plan mode, grilling.
   - Testing: ux-audit.cjs, Playwright MCP after approval, playwright-core.
   - SEO: seo-audit, schema.
   - Animation: gsap-react, gsap-scrolltrigger.
   - All of these appear in the skill list or as built-ins.

## Found during verification
- **The Playwright MCP you had before belongs to the other claude.ai account.** Its sync folder was last updated 5 Nov, and it isn't active under the current login. That is why a pinned project-level server was added.
- **The ui-ux-pro-max "design system" suggestion for the school was generic** (indigo claymorphism). This confirms it should stay a lookup tool, not the decision-maker.
- **Global settings hold plaintext database passwords** inside saved permission rules. They were left untouched; see installation-report.md, "Manual actions".

## Not verified
- The Playwright MCP inside a chat session: it needs your approval first.
- The hooks-based tools: none were installed, so nothing to test.
- Behaviour after signing in to the other claude.ai account. Its synced plugins (including a second Playwright server) would load then.
