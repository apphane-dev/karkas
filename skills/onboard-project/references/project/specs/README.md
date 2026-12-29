---
type: Reference
description: For contributors deciding where to record an app requirement.
---

# Specs

What the app must do and why. Agents and people read this before they change the app, and change it in
the same pull request as the code.

This is not spec-driven development. A request drives the work, and the specs record what was agreed.
Nothing is generated from them. You can start a change before its spec exists, or when the
spec says something else.

| Document                        | Owns                                                                       |
| ------------------------------- | -------------------------------------------------------------------------- |
| `brief.md`                      | what the user asked for at the start, in their words; nobody edits it      |
| `product.md`                    | purpose, glossary, rules, scenarios, assumptions                           |
| `design.md`                     | the look, the screens, the stored data                                     |
| `changes/<slug>.md`             | the outcome, order and combined acceptance scenario of a multi-PR change   |
| `decisions/<slug>.md`           | a choice that is costly to reverse or needs a comparison of alternatives  |
| [`backlog/`](backlog/README.md) | deferred work, including future plans                                      |

A document exists once there is something to say in it. A change starts the document it needs.

- Each fact has one owner. Other documents link to it.
- A plan in `changes/` lasts until its final part ships. The parts that nobody builds yet are in the
  backlog, with their dependencies.
- `product.md` and `design.md` describe the app, including agreed parts that are still in the backlog. They
  hold no history and no progress. Git shows both.
- When `product.md` grows too long to read before a change, move one area to `product/<area>.md`.

## Principles and goals

Both sections are optional in `product.md` or the file for one area. Add an entry when
the owner agrees to it. A change can start without either section.

- **Principle.** State when to prefer one option, what it costs and where it stops applying.
  Link the decisions that explain it. For example, send private reports as copies so the
  sender chooses who gets the file. The sender must send a new copy after an edit.
- **Goal.** Name the outcome for the whole product or one part. Give the measure, target,
  conditions and repeatable check. Link the baseline evidence or mark it unknown.
  For example, offline search should show results within 100 ms on the reference phone
  with 5,000 notes. A faster lookup alone cannot show when results appear.

## Decision records

Save a reason if it could affect a future choice and a reader cannot infer it from the project.
Keep a short reason next to the rule. Use a separate file if reversing the choice is costly
or explaining it requires comparing alternatives and their evidence.

Use one file per decision in `specs/decisions/`. Name it for the question so the path stays useful
if the answer changes. For example, use `note-storage.md`. Link to it from the rule it explains.

Use `dec:<slug>` for short references. For example, `dec:note-storage` means
`specs/decisions/note-storage.md`. In Markdown, link the reference to the file with a relative path.

Give the file a title and four sections in the language of the specs.

- **Context.** What problem do people face? Which constraints matter?
- **Decision.** What did we choose and why? Link the evidence behind the choice.
- **Alternatives.** Which other options did we consider? What ruled each one out?
- **When to reconsider.** What observable change would justify another look?

If the user asks to reconsider a choice, compare the options again. Otherwise, check the conditions
before repeating a comparison. Reuse the decision while its reasons hold unless the user asks for
a change. If the choice changes, update the same file, keep its links valid and let Git track the history.

## Glossary

The glossary owns the domain terms. Keep it in `product.md`. When it gets in the way of the
rules, move it to `glossary.md`. Put this marker right above the table:

```markdown
<!-- glossary -->

| Term | Meaning                             | ru      | Avoid        |
| ---- | ----------------------------------- | ------- | ------------ |
| Week | Seven days that start on a Monday   | Неделя  | sprint, plan |
| Note | Text that a person adds to one week | Заметка | memo         |
```

- Write headings and terms in the language of the specs. The order gives the columns their meaning:
  the term, its meaning, one column per translation, and last the words to avoid.
- Name a translation column with its language code, such as `ru` or `pt-BR`. Leave these columns out
  of a project with one language.
- Give each term one row and one meaning. Within a language, a translation belongs to one term.
- In the last column, list synonyms that are ambiguous or mean something else here, separated by
  commas. A word to avoid for one term can be the name of another.

## Checking specs

Give each Markdown document one top-level title. Define each scenario once, in a heading
such as `## S1 Save a week` in `product.md` or `product/<area>.md`. Refer to it by ID
in prose. Use inline code for literal examples. Link related files with relative Markdown
links. Use the heading slug for a section link.

Run `mise run check:specs` to check titles, scenario IDs, references, local links, the marked
glossary and the backlog. It fails on an empty, repeated or contradictory glossary entry. It
reports the number of glossary terms. If it is 0, check that the marker is there. The checker skips the original brief and external URLs. It also checks local links
in `AGENTS.md`.
