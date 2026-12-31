---
type: Reference
description: For contributors reading or writing a deferred task.
---

# Backlog

The backlog holds deferred work, including future plans. It is never a step before work.
Start a requested task directly. Do not add a backlog entry for it.

An entry usually comes from other work:

- An agent or a reviewer finds a real defect outside the current change.
- The user says "later".
- An idea first needs a choice, a measurement or an event.
- A new product or a large change has parts that nobody builds yet.
- The user declines an idea, and the reason could help with a future decision.

Each entry is one file, `specs/backlog/<slug>.md`. Delete it in the change that does the work.

To choose deferred work, run `mise run backlog` on current main. It groups the entries by next
step. A ready entry waits until the entries in its `after` land on main. When the user asks what
to do next, recommend a ready entry, say why and stop. Start it when they ask for it.

## Adding an entry

If you are the agent and name work for later in a report or recommendation, add and link the
entry in the same turn without asking first. Follow the exceptions below. Ask the user about
choices they need to make now. Keep those questions out of the backlog.

- On your task branch, add the entry and name it in the report and the pull request.
- Without a task branch, commit the entry on a new branch from current main. Open a pull
  request if `AGENTS.md` allows that.
- On someone else's branch, in a read-only request such as a review, or under a skill that leaves the
  backlog alone, propose the entry and wait for the user's answer.

First look for an entry about the same place and symptom, and update that one. The user decides
`worth`. Until then use `later`.

Fix a failure you find only in two cases. The failure is a real risk: loss of saved
data, security, accessibility, or something rare for one person but expected across many, such as a
lost network. Or you can name what a real person plausibly does that causes it. Record any
other failure, for example one that only a script caused, as unproven, with `worth: later`. Use
`next: signal` to wait for a report from a person and `next: probe` for a check that someone can make.
Say what would prove that it happens to people. An entry with `worth: no` for the same failure already
settles it.

## Format

```markdown
---
worth: later
next: signal
added: 2026-01-31
---

# A shared week cuts off long notes

Write a note of 500 characters and share the week. The copy ends in the middle of the note.
Nobody has reported it, and most notes are one line. Fix it when someone loses text.
```

The file name and the heading say the outcome or the defect, not the fix. The heading also shows
which kind of entry it is:

- A defect or a gap states what happens now, in the present tense: "A shared week cuts off long notes".
- A plan or a wish says "should": "A shared week should open in another planner".
- A declined idea says "We will not": "We will not let two people edit one week together".

For a defect, write what a person sees, how to reproduce it, why it was put off and what would
settle it. For a planned part, write what a person will be able to do and link its plan or
scenarios if it has them.

| Field   | Values                                        | Meaning                                                                            |
| ------- | --------------------------------------------- | ---------------------------------------------------------------------------------- |
| `worth` | `yes`                                         | it will be done, only the time is open                                             |
|         | `later`                                       | nobody decided yet; the text says what would decide it                             |
|         | `no`                                          | decided against; the file stays while its reason stops the question from returning |
| `next`  | `ready`                                       | an agent can finish it without a question; only with `worth: yes`                  |
|         | `decision`                                    | a person must choose; the text names the options                                   |
|         | `probe`                                       | a measurement or an experiment, described in the text, comes first                 |
|         | `signal`                                      | nothing to do until the event in the text happens                                  |
| `after` | file names without `.md`, separated by commas | these entries must be merged first; optional                                       |
| `added` | a date                                        | never changes                                                                      |

An entry with `worth: no` has no `next`.

Use one line per field. Write `added` as `YYYY-MM-DD`. Give each prerequisite once.
Dependencies must be acyclic. A declined entry cannot be a prerequisite for open work.
A name in `after` that is missing from both the checkout and main counts as complete. Use a
relative Markdown link when you need to verify a document exists.
