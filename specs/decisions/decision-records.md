# How we record project decisions

## Context

An agent starting a task can see what the project does. It may have no way to tell why the team
ruled out an alternative or what would make it worth trying again. Repeating a comparison costs
time. So does reading and maintaining a record for every choice.

## Decision

Keep a reason when it could change a future choice and a reader cannot infer it from the project.
A short explanation belongs next to the rule. A choice that is costly to reverse or needs a
comparison of alternatives and evidence gets its own file.

The [project format](../../skills/onboard-project/references/project/specs/README.md#decision-records)
gives each question a stable path so links survive a change of answer. Context explains the
constraints. The decision links to evidence. Alternatives explain what ruled out each option.
Conditions for reconsideration tell the [agent](../../skills/design-change/SKILL.md) when to
repeat the comparison. Git keeps the history.

The directory identifies a decision when the full path is visible. In a short reference such as
`dec:note-storage`, the prefix identifies the kind of document and the rest names the question.
The filename supplies the name, so authors have no separate ID to maintain.

## Alternatives

- **Git history alone.** A reader has to locate the relevant change. The commit can omit the reason.
- **A file for every choice.** Readers have to search more files to find the few decisions that
  affect their task.
- **Sequential IDs.** Two authors working in parallel can both pick `DEC-0012`. They must coordinate
  or renumber one record and update its references. The number alone gives no clue about the topic.
- **A numbered record for each change of answer.** Readers have to follow links between records to
  find the current answer.
- **Markdown frontmatter.** The [spec checker](../../docs/tooling.md#specs-and-backlog) needs no
  decision metadata. Authors would have to maintain fields such as the review date and status.

## When to reconsider

- Agents miss relevant records or repeat comparisons while the recorded reasons still hold.
- Readers need to distinguish proposals, accepted decisions and retired decisions outside review.
- People need references that survive file renames, or other systems need a permanent decision ID.
- A tool needs structured fields to index, check or retrieve decisions.
