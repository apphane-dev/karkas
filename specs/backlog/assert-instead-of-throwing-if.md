---
# For maintainers choosing a convention for precondition checks.
worth: yes
next: decision
added: 2026-12-24
---

# A failed precondition reads as one assert, not an if that only throws

Projects get a helper, `assert(value, failure, ErrorConstructor = Error): asserts value`. `failure` is a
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

- Where does the helper live? Karkas ships no app code, so an agent needs either a rule that describes the helper or
  a file to copy. Astro projects have no Reatom, so the helper cannot depend on it.
- Which linter runs the rule? The [settings for a project](../../skills/onboard-project/references/project/.oxlintrc.json) use
  oxlint with built-in rules only. Check whether it can hold
  a custom rule before adding a second linter.
- Does the code of this repository follow the rule too?
