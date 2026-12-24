---
"create-karkas": minor
---

Generated projects are set up for coding agents. `AGENTS.md` has the process and the code rules, `specs/` has a
place for the product spec and a backlog of one file per task, `mise run backlog` lists what can start and what a
branch has taken, and `t3.json` adds a manual Prepare action in T3 Code. mise installs and locks the agent skills.
Agents can build alternative previews, plan a series of pull requests, coordinate work across branches
and audit the app. This needs mise 2026.12.9 or newer.

`--brief brief.md` puts a description of the app in `specs/brief.md`, for an agent to turn into specs and tasks.

A new project passes its own `mise run ci` from the first commit, and measures coverage once per
`mise run validate`.
