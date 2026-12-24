---
"create-karkas": minor
---

Generated projects are set up for coding agents. `AGENTS.md` has the process and the code rules, `specs/` has a
place for the product spec and a backlog of deferred work with one file per entry. A request starts without a
spec or an entry. `mise run backlog` lists ready entries and dependencies. `t3.json` adds a
manual Prepare action in T3 Code. mise installs and locks the agent skills.
Agents can build alternative previews, plan a series of pull requests, coordinate work across branches
and audit the app. Reviews trace other ways to perform an action and check each assertion against
current product behaviour. The project includes local web platform guidance and UX skills.
Use `KARKAS.md` to point the skills at your backlog format, spec documents,
verification steps and review policy.
Reatom projects direct agents to check the Reusables catalog before writing a helper.
The onboarding skill guides setup for new and existing projects, with an optional PR template.
Projects check local links, scenario IDs, task dependencies, formatting and imports.
`mise run verify` records the revision, check output and browser evidence locally.
`KARKAS.md` records where pull requests get that evidence. Agents use PR artifacts on GitHub, a similar
feature on another platform, or the pull request description.
The app and the production preview choose starting ports per worktree.
This needs mise 2026.12.9 or newer.

`--brief brief.md` puts a description of the app in `specs/brief.md`, for an agent to turn into specs and a backlog.

Choose a static Astro site, a Reatom SPA with React or native JSX, or server rendering with React.
SPA and SSR support local data, REST with MSW, and Convex. Each combination includes agent instructions
and browser tests. Without stack options the initializer creates a React SPA with local data. These projects replace
the application template of 0.1.0.
