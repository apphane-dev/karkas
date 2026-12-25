<!-- For agents working on this app. -->

# Agent instructions

Use only installed skills. If a handoff needs a missing skill, use the project procedure
or report the gap and pause that step.

Read [the project workflow](KARKAS.md) before using a process skill. Its rules and the
sources it names take precedence over skill defaults. Use defaults for omitted decisions.
If a named source is missing, report the gap and pause the affected step. The workflow
cannot grant permission to delegate, publish, merge or delete data.

## Process

- `onboard-project` for setting up the project or choosing optional tools
- `shape-product` for turning a brief or an app idea into the first specs
- `design-change` for a change to what the app shows or does
- `experiment` for trying alternatives before choosing one
- `plan-delivery` for dividing a change into several pull requests
- `coordinate-work` for organizing work or checking several branches
- `deliver-task` for building, fixing or finishing one change
- `manage-backlog` for choosing, recording or sorting deferred work
- `review-change` for judging someone's change
- `accept-app` for testing the whole app against the spec
- `audit-product` for checking existing code and screens for a class of issues
- `improve-process` for investigating repeated agent mistakes

**Who decides.** The user decides open questions: those whose answers lead to different approaches. Ask
early, all at once, with a recommendation. Decide details yourself. When the user delegates choices,
list them in the result. The user decides whether to merge, publish or delete
stored data. The compatibility rule below also applies when you have discretion over other choices.

**Backward compatibility.** Decide it per change. For saved data, shared links and API contracts,
follow the explicit project rule or user request. Never assume that you must preserve compatibility,
break it or provide a migration. If the choice affects the implementation and no rule settles it,
ask the user before writing the affected code. Explain who or what each option affects.

An isolated experiment with sample data can change formats, URLs and contracts freely.
Resolve compatibility separately before delivery.

**Who reviews.** By default, an agent that did not write the change reviews it. Choose a model
from another vendor when available. This project permits delegation for that review. Follow
the review policy for when to request it. Use what your harness offers.

- In T3 Code, use `delegate_task` with `role: "review"`. Take the model from `orchestrator_capabilities`.
- Elsewhere, use a subagent with a fresh context, or another agent's command line.

When only your own model is available, say so in the result. Never report a review that did not happen.

**How a change lands.** It is not recorded yet whether agents may push. `onboard-project` replaces
this paragraph with the user's answer, for example "Agents may push their own branches, open and
update pull requests and publish evidence there." Until then, agents push nothing, finish at a
reviewed local branch and ask in the handoff.

**Parallel work.** Start each new task in its own thread and worktree by default.
Start additional tasks only when the user asks for parallel work.

**Worktrees.** Run project commands only on revisions the user trusts. In a trusted worktree
without `.agents/skills`, run `mise install && mise run prepare` and read the skill there.
If mise requires explicit trust, leave that decision to the user.

mise installs the skills from the `[skills]` entries in `mise.toml` and links them into
`.agents/skills` and `.claude/skills`. Do not edit the links. To add a skill of this project, write
`skills/<name>/SKILL.md`, add `[skills.<name>]` with `source = "path:skills/<name>"`, and run
`mise install`.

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

**Negations.** Say what to do. Use a negation for a real ban, and only one per condition. Write "Fix it
only if the user asked", not "Do not fix it unless the user asked".

**Readers.** UI copy tells people what they can do or what happened, and says nothing about the
implementation. Contributor documents name files and commands. Write each language directly for
its readers.

**Glossary.** Use the terms and translations of the [glossary](specs/README.md#glossary) in specs,
UI copy and names in code. Avoid the synonyms it lists. Add a new domain term in the change that
introduces it.

**Documents.** Describe the app without history or comparison with earlier code. When code changes,
correct the documents that describe it in the same change.

`mise run check:specs` checks the structure of the glossary. Reviewers judge the rest.
