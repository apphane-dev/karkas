---
name: experiment
description: Use when the user asks for an experiment, alternative prototypes or a demo to choose how a feature should work, or accepts an offer to try alternatives. Keep using it for revisions until the user ends the trial or requests delivery.
---

# Run an experiment

## What are we deciding?

State one question, the person who needs the answer and one task they can try in every variant.
Read the relevant specs and code. Hold the starting data, device and outcome constant. Change
the approach. For example, to share a list, compare pasting its text into a message with sending
a file. If the question is visual, show the same content in each design.

## Make the choice observable

- Start each variant from the same commit on main, clear of any worker's task claim.
  Give each its own `experiment/<slug>` branch. Use separate
  worktrees and ports for simultaneous previews. Follow the project's rules for parallel agents.
  One agent can try the variants in sequence.
- Use sample data and isolate browser storage. Keep the project's code and safety rules. Build
  only the path that answers the question. Skip unrelated screens, delivery paperwork and the
  full test suite. Leave product specs and task claims alone.
- Try the common task in each running variant. Exercise the state that distinguishes it, such
  as opening a tooltip or recovering from a refused action. Give the user a working local link
  or a command and route to reopen it. Publish only with permission. A preview needs no PR.

## Let the user try it

Give each variant a short name, steps to try, what gets easier, what gets harder and what you
simulated or left unchecked. Recommend one with a reason. Ask which to refine, combine or drop
unless the user delegated the choice. When testing the workflow with a disposable example,
play the sample user yourself and report the choice. Keep real product decisions separate.
Revise the chosen variants against the same task. A preference alone keeps the trial open.

When the user asks for delivery, describe the chosen behaviour, any useful independent parts
and what still needs a decision. Resume a parked task on its own branch after updating from main.
Before splitting it or abandoning it, have its owner restore the claimed task file in a commit,
update any published claim and verify the release with `mise run backlog` on main.
For new work start from current main. Use `plan-delivery` for several PRs
or `deliver-task` for one. Treat the prototype as a reference. Run the normal design, test and
review steps on the delivery branch. Stop trial servers when the user finishes trying them.
