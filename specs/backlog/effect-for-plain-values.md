---
worth: yes
next: decision
added: 2026-12-24
---

# Generated projects use Effect for what Reatom does not own

Reatom owns state and processes: atoms, actions, async work, forms, routes and lifecycle. Effect describes plain
values. An agent that parses a response or adds a variant then has one known tool for it.

- `Schema` parses untrusted data and checks invariants at a boundary. External data is `unknown` until parsed.
- `Brand` tells ids, units and other primitives apart.
- `Result` carries every expected typed failure of a domain operation. Loading and error states of the UI stay in
  Reatom.
- `Match` handles a discriminated union exhaustively, so a new variant fails to compile.

Limits to keep:

- Use each tool only where its concept exists, never to have the import. The dependency arrives with its first real use.
- The Effect runtime (`Effect`, `Layer`, `Stream`, `Ref` and similar) does not run the app and does not own state. An
  isolated infrastructure process may use it if it returns a `Promise`, a `Result` or a plain value.
- A boundary that should not depend on one library accepts Standard Schema.

Decide first:

- Does the rule also apply to projects without Reatom, such as Astro, and to the code of the generator?
- What is the first use in the small templates? The REST client that checks a response by hand is a candidate:
  [its source](../../packages/create-karkas/slices/rest-msw/src/entities/prompts/index.ts).
- How much may it add to the bundle? Measure the first use.
- Which part can a linter check, for example `Match` in place of an `else if` chain?

This is too large for one change. Start with the rule and one real use, then plan the rest with `plan-delivery`.
