---
type: Reference
description: For contributors reading or writing a deferred task.
---

# Backlog

The backlog holds deferred work, including future plans. It is never a step before work.
A request starts at once, and nobody adds an entry for it.

An entry usually comes from other work:

- An agent or a reviewer finds a real defect outside the current change.
- The user says "later".
- An idea first needs a choice, a measurement or an event.
- A new product or a large change has parts that nobody builds yet.
- The user declines an idea, and the reason stops the same question from returning.

Each entry is one file, `specs/backlog/<slug>.md`. The change that does the work deletes it.
The skill `manage-backlog` says when an agent adds an entry and when it only proposes one.

To choose deferred work, run `mise run backlog` on current main. It groups the entries by next
step. A ready entry waits until the entries in its `after` land on main.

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
