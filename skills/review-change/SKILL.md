---
name: review-change
description: Use when asked to review a branch, diff, pull request, spec or backlog in this project, or when another agent hands over its work for review.
---

# Review a change

You did not write this. Judge it from the files: the author's message is a claim, not proof. Do not edit,
commit or comment on the pull request.

Read the diff together with the code around it, `AGENTS.md` and the specs it touches.
For a specialist brief, apply only the requested checks and say which area you covered.

1. **Problem.** Does the change do what was asked, and nothing else?
2. **Behaviour.** Trace each scenario from the person's action to what they see. Then look for what the
   code allows and the scenarios do not mention: an empty list, a second click, a reload, a deleted item
   that something still points at, a date at a boundary.
3. **Structure.** Check the code rules in `AGENTS.md`, above all: one owner for each fact, actions that do
   what their name says, no effects that sync derived state, no invalid combinations.
4. **Need.** For each new helper, option, abstraction and dependency, name the requirement that needs it.
   With none, it is a finding.
5. **Tests.** For each test, name the regression that turns it red. With none, or when its expected value
   comes from the code under test, it is a finding. Is a scenario not covered?
6. **Checks.** Did the change disable a rule, lower a threshold, skip a test or add an ignore entry without
   a reason that holds?
7. **Interface.** Can everything be reached and named with a keyboard and a screen reader? Do texts use the
   vocabulary of `specs/product.md`? Does text explain the implementation to the person?
8. **Documents.** Search the specs and docs for links to changed paths, including names before
   moves and deletions. Read those passages. Are they still true? Is a statement repeated where
   a link would do?

For specs, plans and a backlog without code, compare them with the request. What is missing,
invented or impossible to check through the app? Can each task ship in its proposed order?

## Findings

- Report a problem only with a location and a consequence: what a person sees go wrong, or what the next
  change will trip over.
- Prefer deleting to adding. When a correction needs a new mechanism, first ask whether anyone would miss the
  rule that causes it.
- Do not ask for unrelated work, for tests of unlikely cases, or for your own taste.
- In a follow-up, judge the open findings and what changed because of them. Report something new only if it is
  a blocker. Say for each earlier finding whether it is resolved.

Severity: `blocker`, the result is wrong or missing; `should`, a real defect that someone will meet; `nit`,
everything else.

Answer with one line per finding, `[severity] file:line problem. Fix: smallest correction`, then what you did
not check, then `VERDICT: CHANGES` when a blocker or a `should` is open, otherwise `VERDICT: APPROVE`.
