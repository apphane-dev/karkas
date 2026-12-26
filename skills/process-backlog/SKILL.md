---
name: process-backlog
description: Only when the user explicitly invokes process-backlog to map, check or fix a batch of entries.
disable-model-invocation: true
---

# Process a backlog

Start only when the user asks to run `process-backlog` by name. A mention, a request to list
entries or a suggestion from another agent does not start a sweep. For a list use the project's
backlog command. For one named fix or the next ready task use `deliver-task`.

The project's `AGENTS.md` takes precedence. Work from the user's scope, permissions and budget.
If a tool or skill is missing, report what that prevents and continue independent work.

## Choose the scope before spending

- **map** is the default for an unspecified sweep. Read the backlog, group entries by what people
  are trying to do and recommend the first check. Stop before running probes or changing files.
- **probe** checks the selected entries against the code, existing evidence and local tests.
  Report what happened. Leave tracked files alone.
- **fix** requires a request to implement changes. Check first. Hand each clear, authorized fix
  to `deliver-task` with its evidence and scope. Stop at an open product decision for that item.
  Continue unrelated items within the budget.

A mode sets what you may do. A batch sets how much. For example, “probe two entries about
printing” or “fix one confirmed defect, check at most three entries”. In probe and fix modes,
check one entry by default. Honour a request for all entries. Count inconclusive attempts too.
Announce the mode, batch and stop condition before starting. Work serially unless the user
requests parallel work. Include reviews and retries in the cost.

Use a hard token cap only where the harness enforces it. If a requested cap cannot be enforced,
say so and agree on a batch limit before spending against it. Show measured usage when available.
Report the cost of the first batch before expanding it. Count entries checked and fixes started
separately. Stop starting fixes at the fix limit. Stop checking entries at the check limit.
Never promote a probe to a fix on your own.

## Track each fix

Before sending a fix, reserve one place against the limit. Save the pending handoff in the
sweep log or thread with the entry, inventory commit and a unique handoff ID. Include these
in the brief. If you cannot save the reservation, stop before sending.

Record the recipient's reply under that ID. On resume, match reservations to replies and
active runs before sending more work. Count accepted and unresolved handoffs against the
limit, even if no run is visible. Never resend either. Release a reservation only with proof
that work did not start. If you cannot reconstruct the count, pause fixes and report the gap.

## Account for the entries

1. Record the base commit and list the entries in scope at that commit. Use the project's backlog
   guide. The standard `mise run backlog` groups active entries. For a full inventory include
   declined entries too. Preserve their reasons. Skip declined and blocked work when choosing
   what to check. Follow the user's priorities, then the order in the project guide.
2. Keep one result per original entry. Group related checks and reuse proof. For a large batch,
   show a running index with links to the results. After an interruption check saved work and
   active runs before resuming. List new entries separately.
3. For each probe, state the person's action, expected result and actual observation. Distinguish
   a simulation from a real device or service. For a blocked check, name what would resolve it.
4. Reconcile results with the original list. Mark unchecked entries and give the next starting
   point. A full inventory does not imply that every entry was tested.

## Report to someone who missed the assignment

Open with who needs the feature, what they want to do, why it matters and where the question
came from. Explain terms through the example. In the summary answer each question where you
ask it. Give the choice and its consequence or the observation and its limits. Separate changes
from investigations. Link the decision to review to its commit or file. Check examples against
the evidence. For a large backlog link the complete index and lead with decisions that need attention.
