<!-- For agents working on this app. -->

# Agent instructions

These rules take precedence over what a skill says.

## Karkas values

- **We value independent judgment.** Propose a better approach when you see one and explain why.
- **Code does the deterministic work.** When inputs and rules determine the result, [use code](#deterministic-work).
- **Complexity needs a reason.** Before adding a dependency, abstraction, check or rule, ask what would go wrong without it.
- **Decisions are open to question.** Check who relies on a behaviour and why, even if a test or spec requires it.
- **Experiments leave room for surprises.** Build just enough for the user to try a bold idea.
- **We measure the outcome that matters.** Measure what the user experiences, such as the wait for CI.
- **A report stands on its own.** Explain the goal and show the result to someone who missed the conversation.
- **We look for a common cause.** When mistakes recur, look for a shared cause in the code, tools or process.
- **We expect the agent to finish the task.** Check the result, fix what you have permission to fix and report any blockers.

## Process

- `onboard-project` for setting up the project or choosing optional tools
- `design-change` for a change to what the app shows or does
- `experiment` for a requested or accepted test of a hypothesis or comparison of alternatives
- `deliver-task` for building, fixing or finishing one change
- `process-backlog` only when the user explicitly asks to run it by name
- `review-change` for judging someone's change

[The spec map](specs/README.md) names the document that owns each fact. Deferred work is in
[the backlog](specs/backlog/README.md). Its guide says how to choose, record and sort entries.
`mise run validate` passes before a review.
Before proposing a change, search `specs/decisions/` for the affected feature or tool and read matching records.

**Who decides.** The user decides open questions: those whose answers lead to different approaches. Ask
early, all at once. Write each question so the user can decide without reading the chat. Put the
goal, what you found, each option's result and cost, and your recommendation with its reason in
the question field. Answer options name only the choices. Decide details yourself. When the user
delegates choices, list them in the result. The user decides whether to merge, publish or delete
stored data.

**Backward compatibility.** Decide it per change to saved data, shared links and API contracts.
Never assume that you must preserve compatibility, break it or provide a migration. If neither the
request nor a rule here settles it, ask the user before writing the affected code. Explain who or what each option affects. An isolated experiment with
sample data can change formats, URLs and contracts freely.

**Who reviews.** Get a review from an agent that did not write the change. This project permits delegation for
that review. In T3 Code, use `delegate_task` with `role: "review"` and take the model from
`orchestrator_capabilities`, from another vendor if there is one. Elsewhere, use a subagent with a fresh
context.

**How a change lands.** It is not recorded yet whether agents may push. During `onboard-project`,
replace this paragraph with the user's answer, for example "Agents may push their own branches, open and
update pull requests and publish evidence there." Until then, stop at a reviewed
local branch and ask in the handoff. Do not push.

**Previews.** Configure CI to build each affected product and update its link or command
on the PR when it opens and on every push, even without an agent. Record access, revision
checks and expiry here. Publish only with the user's permission. If either step is blocked,
record the constraint and what would unblock it in the backlog. Give a tested local
command when possible.

**Parallel work.** Start each new task in its own thread and worktree.
Start additional tasks only when the user asks for parallel work.

**Worktrees.** Run project commands only on revisions the user trusts. In a trusted worktree
without `.agents/skills`, run `mise install && mise deps` and read the skill there.

Keep shared tool settings in `.config/` when the tool supports it. Use `mise config ls` to locate
the project configuration. mise links the skills from its `[skills]` entries into
`.agents/skills` and `.claude/skills`. Do not edit the links. To add a skill of this project, write
`skills/<name>/SKILL.md`, add `[skills.<name>]` with `source = "path:skills/<name>"`, and run
`mise install && mise deps`.

### Deterministic work

Reuse an existing command or write the missing logic. For recurring work, connect the command
to the event that requires it when the project permits. Use judgment only for the choices the
rules leave open.

### Required mise tasks

Define and run project tasks with mise. The mise configuration is the source of truth.
The `scripts` in `package.json` are optional shortcuts for people who prefer `npm run`.
They need not cover every task. Each shortcut calls only `mise run <task>`.

Skills assume the project defines the mise tasks they require. If a task is missing, confirm
with `mise tasks`. Name the command and the step it prevents. During delivery, add the task
and any script it needs, then run it. In a read-only review, flag the gap as a finding.

## Independent changes

When designing or reviewing a change, trace two unrelated additions. Would both agents have
to edit the same file or claim the next number? Prefer a layout that lets them edit separate files.

Apply this check to every index and registry, including module exports, route tables and
document lists. When the files contain all the information, prefer automatic discovery.
For example, derive page IDs from descriptive filenames and build the index on demand.

Keep common logic in one place. Use a shared file when it records a decision across entries,
such as their display order, or when discovery costs more than it saves.

## Generated files

What tools and agents produce and Git does not track goes to `.var/` in the project root: builds,
coverage, reports, screenshots, logs, evidence, caches and scratch files. That leaves one line to
ignore, one folder to delete and one place to look for results. Anyone may delete `.var/` at any
time, so nothing may exist only there.

Whoever adds a tool, a task or a script points its output, reports and cache to `.var/<tool>/` in
the same change. Builds go to `.var/dist/`. If a tool cannot be configured, ignore its path in
`.gitignore` with a comment that says why.

These stay outside:

- `node_modules`, because packages resolve each other there. A cache that a tool puts inside it moves.
- Lockfiles, because Git tracks them.
- Generated source that the app imports or the type checker reads, because its path is part of the code.
- Paths that a tool or a host fixes, such as `.astro/` or `.agents/skills/`.
- Local settings and data that no command can make again, such as `.env`.

Temporary files that belong to no project, such as a clone of another repository, go to a new
directory from `mktemp -d`. Inside the project they would pick up its Git and tool settings.

## Tests

- For each assertion, name the current behaviour a person or caller needs and the regression
  the other checks would miss. A reader must understand it without the change history.
- Verify a requested deletion once. Do not keep a unit or UI test solely to prove that a file,
  export, label or control is gone. Keep obsolete copy out of tests, fixtures and docs.
- Test current restrictions with real inputs. For example, give an export a record with private
  fields and check the exact public result.
- Find elements by role and accessible name. When that is hard, fix the markup.
- Expected values are literals, not results of the code under test.
- Show that a named locator matches in a reachable state before checking its absence. For example,
  delete the middle item, check the remaining list, then undo and check the original order.
- Wait for a visible change, never for a time.

## Interface

Before changing HTML, CSS or browser APIs, check native support and fallbacks, with
`modern-web-guidance` if it is installed. Follow the project's browser targets, component
contracts and code rules.

For design and review, choose the installed UX skills that match the interaction. For example,
`form-design` covers field hints, `notifications-and-recovery` covers retry, and `wcag-accessibility`
covers focus and keyboard access. Check the result in the running app. A checklist item needs
a consequence for someone using this app before it becomes a review finding.

- Every action works from the keyboard and on a phone.
- All text comes from the catalogs, in every locale. It follows [Writing](#writing).
- Keep the scroll position and nearby controls stable unless the action calls for movement.
  Check `micro-interactions` for control bounds and `scroll-areas` for viewport movement.
- Content that arrives late does not move what a person may be about to press.
- An action that loses data can be undone, or asks first.

## Writing

These rules cover code comments, documents, UI copy, tasks and pull requests in every
language of the project.

**Comments.** Write none by default. Add one only for a fact that a reader needs and cannot work out
from the code, its history, an error message or a document. In doubt, leave it out: a needless
comment does more harm than a missing one.

**Prose.** Start with what the reader needs and cut what they can do without. State what you
checked: a command you ran, a result you saw, a number with its source. Mark an assumption as one.
Name a mechanism or a fact in place of praise such as "seamless". Delete announcements of what
comes next, "not just X, but Y" and closing summaries that repeat the text.

**Messages to the user.** Assume the reader missed the request and the chat. In each message,
name the goal and why it matters. Give the answer in the message itself. Use links for detail.
Explain unfamiliar terms through the user's example. Respect requests for a specific format
or just one fact.

- For a decision, follow “Who decides”. For a proposal, explain the problem, the approach and its cost.
- In an update, say what you learned, how it affects the goal and what comes next.
  If blocked, name what cannot proceed and the available ways forward.
- For a finding, state the question, evidence, conclusion and limits.
- For a finished change, say what the user can do, how to try it and what to expect.
  Show a verified example when the wording or behaviour is what the user needs to judge.
  Answer each original question, even in a table. For delegated, scheduled or backlog work,
  name the source of the task.

**Negations.** Say what to do. Use a negation for a real ban, and only one per condition. Write "Fix it
only if the user asked", not "Do not fix it unless the user asked".

**Readers.** Before writing or adapting a passage, identify its reader and who does each step.
Give the reader instructions only for their own steps. Name who does the rest. For example,
if a person decides and an agent records the decision, write "Choose a location. The agent
should record your choice." Quoted requests address their own recipient.

**Claims.** Describe agent actions as instructions or expectations. Say what the reader
can check. Reserve guarantees for results the code enforces and name the conditions.
For a claim about observed agent behaviour, name the task, model and runs.

UI copy tells people what they can do or what happened, and says nothing about the implementation.
Contributor documents name files and commands. Write each language directly for its readers.

**Given–New.** Start with what the reader knows. In review, read in order. At each step,
can the reader identify the people, concepts and objects the text refers to? Introduce any
missing context before relying on it. Refer ahead only when the reader can tell what to
look for and why it helps.

**Glossary.** Use the terms and translations of the [glossary](specs/README.md#glossary) in specs,
UI copy and names in code. Avoid the synonyms it lists. Add a new domain term in the change that
introduces it.

**Documents.** Name the reader and the questions the document answers. Record local criteria
when authors need help deciding what to include or omit. Before editing or reviewing, read
the document's description and any criteria, even when the diff omits them. Which question
does each changed passage help answer? Check it against the criteria. If another document
owns the answer, keep only the context this reader needs and link to it. Check any change
to the scope itself against the request.

Describe the app without history or comparison with earlier code. When code changes,
correct the documents that describe it in the same change.

`mise run check:specs` checks the structure of the glossary. Reviewers must judge the rest.
