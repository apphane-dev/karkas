---
name: experiment
description: Use when the user requests or accepts an experiment to test a product or technical hypothesis, compare prototypes or try a demo. Continue through revisions until the user ends the trial or requests delivery.
---

# Run an experiment

The project's `AGENTS.md` takes precedence over this skill. If a tool, a skill or access is missing, do
what you can without it and say what was missing.

## What are we deciding?

State one question and who needs the answer. Read the relevant specs, including
any principles and goals. Read the related decision records and code.
Check whether existing evidence answers the question.
Keep trials isolated from real records and services. Use sample data and leave the
product specs and backlog alone. Ask before spending a separate budget. A trial
ends with a recommendation. Adopt changes only on a delivery request.

## Test a hypothesis

For a measurable claim, predict the outcome and name the observation that would
change your recommendation before running the check. Use the smallest test that
could disprove the claim. Compare with the baseline under matching conditions.
Measure the outcome people care about. For example, time the full check when
a faster install is meant to shorten CI. Report variation across repeated runs.

Give the steps, measurements, limits and recommendation. If the evidence cannot
distinguish the options, say what would settle it. Stop unless the user asks for
another trial or delivery.

## Compare prototypes

Choose one task people can try in every variant.
Hold the starting data, device and intended outcome constant. Change
the approach. For example, to share a list, compare pasting its text into a message with sending
a file. If the question is visual, show the same content in each design.

- Start each variant from the same commit on main. Give each its own
  `experiment/<slug>` branch. Use separate worktrees and ports for simultaneous previews.
  One agent can try the variants in sequence.
- Isolate browser storage. Keep the project's code and safety rules. Build
  only the path that answers the question. Skip unrelated screens, delivery paperwork and the
  full test suite.
- In an isolated trial, use the format, links and API that suit the question. Skip compatibility
  code and migrations.
- Try the common task in each running variant. Exercise the state that distinguishes it, such
  as opening a tooltip or recovering from a refused action. Give the user a working local link
  or a command and route to reopen it. Publish only with permission. A preview needs no PR.

## Let the user try it

Give each variant a short name, steps to try, what gets easier, what gets harder and what you
simulated or left unchecked. Recommend one with a reason. Ask which to refine, combine or drop
unless the user delegated the choice.
Revise the chosen variants against the same task. A preference alone keeps the trial open.

When asked to build, use the [delivery handoff](references/delivery.md).
Reopen compatibility decisions before adopting a prototype.

Stop trial servers when the user finishes trying them.
