# Backlog

One file is one task: `specs/backlog/<slug>.md`. The list is what is left to do. A task has no "done"
state: the branch that does the work deletes the file.

```bash
mise run backlog
```

This lists what can start, what a branch has already taken, and what waits for an answer.

## Format

```markdown
---
worth: yes
next: ready
after: write-and-tick-items
added: 2026-01-31
---

# Move an item to another day

A person can move an item to another weekday from the keyboard and by dragging. Scenarios S7 and S8.
```

The file name says the outcome or the defect. The text says what a person will be able to do, or what goes
wrong and how to see it.

| Field   | Values                                        | Meaning                                                                            |
| ------- | --------------------------------------------- | ---------------------------------------------------------------------------------- |
| `worth` | `yes`                                         | it will be done, only the time is open                                             |
|         | `later`                                       | nobody decided yet; the text says what would decide it                             |
|         | `no`                                          | decided against; the file stays while its reason stops the question from returning |
| `next`  | `ready`                                       | an agent can finish it without a question; only with `worth: yes`                  |
|         | `decision`                                    | a person must choose; the text names the options                                   |
|         | `probe`                                       | a measurement or an experiment, described in the text, comes first                 |
|         | `signal`                                      | nothing to do until the event in the text happens                                  |
| `after` | file names without `.md`, separated by commas | these tasks must be merged first; optional                                         |
| `added` | a date                                        | never changes                                                                      |

A task with `worth: no` has no `next`.

## Taking a task

Fetch remote branches with `git fetch --prune` when there is a remote. Select work with
`mise run backlog` in a clean checkout at current main. On a feature branch the command
lists that branch's files.

Before design or code, commit the deletion of the task file on its own branch. The command
lists every branch in this clone that claims it. A local branch and its remote copy can
represent the same worker. Settle competing claims before continuing. Other clones see a
claim only after a push and fetch.
