---
worth: yes
next: decision
added: 2026-12-24
---

# A failed precondition reads as one assert, not an if that only throws

Generated projects get a helper, `assert(value, failure, ErrorConstructor = Error): asserts value`. `failure` is a
string, or a function that runs only when the check fails. The function returns the message or a ready error, so
`cause` and extra fields survive.

A lint warning finds an `if` without `else` whose only statement throws a new error with an argument. It states a
preference. An explicit `throw` stays where it says more, for example when the message needs a field that exists only
in the failed branch. A suppression says why.

Traps when converting code:

- Invert the condition.
- Keep the error class and the message.
- Use the function form when the message is costly to build.

Decide first:

- Where does the helper live? Astro projects have no Reatom or shared page model, so a slice that all projects
  get is one option.
- Which linter runs the rule? The small templates run
  [oxlint](../../packages/create-karkas/slices/web/.oxlintrc.json) with built-in rules only. Check whether it can hold
  a custom rule before adding a second linter.
- Does the code of this repository follow the rule too?
