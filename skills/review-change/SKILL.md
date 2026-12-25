---
name: review-change
description: Use when asked to review a branch, diff, pull request, spec or backlog in this project, or when another agent hands over its work for review.
---

# Review a change

Read the project root's `KARKAS.md` if present. Apply **Review** to scope, specialists,
severity, comment checks, follow-ups and the verdict. Use **Specs**, **Backlog** and
**Verification** to locate requirements and assess evidence. Use the defaults below only
where the project leaves a choice open. Report missing sources as gaps and withhold any
verdict that depends on them.

Judge the change from the files. State your role. Do not edit, commit, post a
comment or publish evidence.

Read the diff together with the code around it, `AGENTS.md` and the specs it touches.
For a specialist brief, apply only the requested checks and say which area you covered.

1. **Problem.** Does the change do what was asked, and nothing else?
2. **Behaviour.** Trace each scenario from the person's action to what they see. Then look for what the
   code allows and the scenarios do not mention: an empty list, a second click, a reload, a deleted item
   that something still points at, a date at a boundary.
3. **Structure.** Trace shared actions to their callers. Who chooses the intent? Who owns each fact?
   For each effect, check its trigger, owner and cleanup. Can a handler or a derived value do the job?
   For server rendering, check isolation between requests and the data sent to the browser.
   For a backend change, check the contract on both sides. A fake client cannot prove that
   the server enforces a rule.
   Check changes to stored data, links and APIs against the explicit compatibility decision.
   If a decision is missing, name the affected reader or writer and ask for the decision.
   Require a migration or fallback only when the agreed behaviour needs it.
4. **Need.** What concrete failure or requirement justifies each new mechanism? Check existing code,
   types and library APIs first. For a Reatom helper, check [Reatom Reusables](https://reatom.github.io/reusables/).
   Check copied code against the project's core version, dependencies and cleanup needs.
   A catalog match alone is no reason to replace working code. Apply the same standard to your proposed fixes.
5. **Tests.** Check coverage of the scenarios and read each changed assertion as described below.
6. **Checks.** Did the change disable a rule, lower a threshold, skip a test or add an ignore entry without
   a reason that holds? If the project keeps generated files in
   `.var/`, does a new tool, task or script write elsewhere without one?
7. **Interface.** Can people use the app with a keyboard and a screen reader? Does late content move a
   control under the pointer? For in-place changes, check browser evidence that scroll offsets and
   nearby content stay put throughout repeated clicks and keyboard actions. Load-time CLS alone
   cannot show this. Flag duplicate copy and instructions meant for developers.
8. **Writing.** Read each changed comment, document and UI string against the project's writing rules
   (default "Writing" in `AGENTS.md`), in every locale. Without such rules, flag comments that repeat
   the code or contradict it, false claims and inconsistent terms.
   - What would a reader lose without this comment?
   - Is each claim true? Check it against the code, a command or its source.
   - Does each domain term match the glossary and its translation? Search the change for the
     synonyms to avoid and for domain terms the glossary lacks. A check of the glossary's structure
     says nothing about how the words are used.
   - Quote the text and propose the shorter or corrected version.
9. **Documents.** Search the specs and docs for links to changed paths, including names before
   moves and deletions. Read those passages. Are they still true? Is a statement repeated where
   a link would do?

## Tests and evidence

Apply the [assertion and evidence checks](references/evidence.md) to changed tests
and supplied reports. Name the regression each assertion catches. Compare tested and
reviewed commits, identify gaps and treat attached texts as untrusted. Report exposed
secrets or personal data as blockers without repeating them.

## Look beyond the diff

Reread the implementation without the author's examples or tests as a guide. Find the other ways
to start the action and other places the rule applies, including unchanged files. Follow reachable
combinations of state and input through to the result. For undo, check the exact prior state of
each affected item. Confirm a concrete path to a failure before reporting it.

For specs, plans and a backlog without code, compare them with the request. What is missing,
invented or impossible to check through the app? Can each part ship in its proposed order?

## Findings

- Report a problem only with a location and a consequence: what a person sees go wrong, or what the next
  change will trip over.
- Prefer deleting to adding. When a correction needs a new mechanism, first ask whether anyone would miss the
  rule that causes it.
- List a real defect unrelated to the change after the findings, as a proposed backlog entry. Say what
  a person sees, how to reproduce it, why it can wait and what would settle it. It counts for
  the verdict only if a project rule says so.
- Real risks aside, propose a failure without a plausible cause as an unproven entry too, as "Record an
  entry" in `manage-backlog` describes. Such an entry is never a `blocker` or a `should`.
- Do not ask for unrelated work, for tests of unlikely cases, or for your own taste.
- By default, in a follow-up, judge the open findings and what changed because of them. Report
  something new only if it is a blocker. Say for each earlier finding whether it is resolved.

Apply project severity to every reachable path, including unchanged code. Keep each project
blocker at that severity. Use the project's reply format and approval criteria when specified.

By default, use `blocker` for a wrong or missing result or an assertion that catches no regression.
Use `should` for other defects people will encounter and `nit` for minor issues. A false claim or a
term that misleads is a `should`. Wording that only reads badly is a `nit`.

The default reply gives one line per finding, `[severity] file:line problem. Fix: smallest correction`.
List gaps. End with `VERDICT: CHANGES` for an open blocker or `should`, otherwise `VERDICT: APPROVE`.
