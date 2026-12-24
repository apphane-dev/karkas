---
worth: later
next: decision
added: 2026-12-24
---

# Generated projects state structure rules that no command checks

A page can import another page, and code that nothing uses can stay. `mise run ci` passes in both cases. The
[layer rules](../../packages/create-karkas/slices/reatom/AGENTS.md#where-code-goes) depend on a reviewer.
The linter also runs without type information, so it misses a promise that nobody awaits.

Candidates, each with its cost:

- **Layers.** Steiger with its Feature-Sliced Design plugin checks imports between layers. Two dev dependencies.
- **Unused code and duplicates.** Fallow, as in this repository. It needs exceptions for sample code.
- **Type-aware lint.** An option of oxlint with one more dependency.
- **Coverage thresholds.** The tests run against the production build, so coverage needs separate instrumentation.

Options: add the first three to the `web` and `reatom` slices (recommended, they check rules we already state), or
leave structure to review. Coverage is not worth its setup in a project with one page.
