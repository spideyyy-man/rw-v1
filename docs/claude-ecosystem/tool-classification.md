# What kind of thing each tool is

The candidate list mixed six kinds of tools. They install differently, run differently and carry different risks.

| Kind | What it is | Runs code? | Where it lives | Examples here |
|---|---|---|---|---|
| **Skill** | A folder with SKILL.md (instructions) and optional references/scripts. Loaded only when its description matches the task | Only if Claude runs a bundled script | `.claude/skills/<name>` (project) or `~/.claude/skills` (user) | ui-ux-pro, scroll-craft, schema, seo-audit, ui-ux-pro-max, gsap-react |
| **Plugin** | A package that can bundle skills, agents, commands, **hooks** and MCP servers. Installed from a marketplace | Hooks run automatically on events, outside model approval | `~/.claude/plugins/…`, enabled in settings.json | frontend-design, design-skills, mattpocock-skills. *Rejected:* Impeccable, ECC, Oh My ClaudeCode (hooks) |
| **MCP server** | A separate process or web service that gives Claude new tools | Yes, a server process or remote API | `.mcp.json` (project), `~/.claude.json` (user), or inside a plugin | playwright (project), Claude Docs, Google Docs/Sheets. *Skipped:* Firecrawl, Serena, Figma, Open SEO |
| **Hook / status line / proxy** | Automation on Claude Code events, a terminal status bar, or a relay between Claude Code and the API | Yes, on every event or request | settings.json `hooks`, `statusLine`, environment base URL | None installed. *Rejected:* Claude-Mem, RTK, Claude HUD, Headroom, Caveman, Planning with Files |
| **CLI utility** | A program you or Claude run in the shell | Yes, when invoked | PATH, global npm/uv tools | node, npm, python, uv, git, gh, hyperframes. *Skipped:* playwright-cli, graphify, rtk, uipro |
| **Library** | Code the website imports | Yes, in the site | `package.json` of the app | motion (v1), and later gsap and @gsap/react, @playwright/test. Not Claude tools |

## Rules of thumb used in this setup
- A skill is the lightest option: text that loads on demand. Prefer it.
- A plugin is only as safe as its hooks. Read `hooks/hooks.json` before installing. A plugin with no hooks and no MCP is as light as a skill.
- An MCP server adds tools to every session. Pin its version, and keep it at project scope when only one project needs it.
- Hooks, status lines and proxies change every session in every project. None are needed for this site.
- Libraries are installed when the code that uses them is written, never as part of tool setup.
