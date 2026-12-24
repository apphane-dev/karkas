## Project checks

See [Verification](KARKAS.md#verification) for required checks.
`mise run validate` checks specs, tasks, formatting, imports and types. It runs Playwright scenarios
against the production build. Put each product scenario in `tests/`. Use the real interface
and assert what the person sees. Run `mise run test:run` for the browser checks alone.

Use `mise run dev` for development and `mise run preview` for the built app. Each worktree
picks a starting port. Open the printed address. Stop only your own server.
