# Workflow

## Overview

Karkas gives a project what coding agents need to build and maintain it: specs, a backlog, process skills,
code rules, and checks. It does not run the agents. You work in a harness of your choice. T3 Code is the one
we design for, because it shows many threads side by side and lets an agent on one vendor's model ask
another vendor's model for a review.

## Read source first

| File                                                        | Why it matters                                                |
| ----------------------------------------------------------- | ------------------------------------------------------------- |
| `skills/*/SKILL.md`                                         | When each skill applies and where its work ends               |
| `packages/create-karkas/template/AGENTS.md`                 | Which skill applies when, who decides, who reviews, code rules |
| `packages/create-karkas/template/specs/README.md`           | Which document owns what                                      |
| `packages/create-karkas/template/specs/backlog/README.md`   | The task format                                               |
| `packages/create-karkas/template/.config/scripts/backlog.ts` | `mise run backlog`                                           |
| `packages/create-karkas/template/t3.json`                   | How T3 Code prepares a worktree and starts the app            |

## Who owns what

| Part                                    | Owner       | How it changes                                             |
| --------------------------------------- | ----------- | ---------------------------------------------------------- |
| Process skills                          | Karkas      | `mise skills upgrade` in the project, a reviewable lock change |
| `AGENTS.md`, `specs/`, checks, `t3.json` | the project | edit it                                                    |

A project that disagrees with one skill declares its own under the same name:
`[skills.deliver-task]` with `source = "path:skills/deliver-task"`. mise prefers it to the one from Karkas.

## Opinions and their reasons

**The harness runs the agents.** You see each thread, answer it and redirect it. A program that starts agents
in the background can do none of that, and works only for a project it starts from nothing.

**The backlog is files.** An agent in any harness can read them, and a task disappears in the same merge as
its code arrives. The branch that deletes the file has taken the task, so parallel agents need no tracker.

**Say what before how.** `product.md` has no screens and no code in it. You can compare it with your brief, and
a tester can check the app against it without knowing how the app was built.

**Ask early, or record the guess.** An agent asks when the answers lead to different approaches, before it
writes code. When you tell it to decide, it lists its choices, and you correct a sentence and not a codebase.

**Design before code.** An agent names the empty and failed states and the owner of each fact first. These are
expensive to add to finished code.

**Tasks are slices.** A task goes from storage to interface and leaves the app usable. A plan by layers shows its
mistakes only at the end.

**Commands first, opinions second.** `mise run validate` passes before the review, so a reviewer never spends a
round on something a linter can say.

**Another model reviews.** A model tends to accept the mistakes it makes. A finding needs a consequence, and
a follow-up stays on the open findings, or reviews never end.

**Simplify the rule, not the code around it.** Agents answer a rare case with a mechanism, and the mechanism has
rare cases of its own. When a rule costs more than a person gains from it, the rule changes.

**The app is tested, not the tests.** `accept-app` performs every scenario in the production build and then lives
through a week with the clock moved forward. Scenarios can all pass while the page left open since Friday fails
on Monday.

**You merge.** Agents stop at a pull request.

## Not opinions

- The harness and the models. The skills name T3 Code tools only where they save a step.
- The component library. The template's components are there so the first screen has buttons.
- A backend. The template keeps data in the browser and has no rules for a server.

## Workflows

### Develop a feature in an existing app

Suppose someone asks to share a week from a planner. The planner stores data in the browser.
Sharing a copy and editing together have different costs. The agent asks which result matters.

1. **"A copy. Let me try text and a file."** [Experiment](../skills/experiment/SKILL.md)
   gives you the same sample week in two previews. Try each on your phone. You can ask for
   another version without committing to delivery.
2. **"Plan the file option."** [Plan delivery](../skills/plan-delivery/SKILL.md) checks main.
   Exporting a readable file works on its own. Importing it into another planner needs the file
   format. The import task names the export task in `after`. The plan describes how to verify
   the round trip. A single PR needs no plan file.
3. **"What can start now?"** [Coordinate work](../skills/coordinate-work/SKILL.md) checks
   dependencies, active branches and shared files. It recommends work and waits. Ask it to
   assign work in parallel when you want more agents.
4. **"Deliver the export."** [Deliver task](../skills/deliver-task/SKILL.md) starts on main
   in a worktree, gets the affected areas reviewed and reports the result. After you merge,
   ask for an updated plan. The last owner checks the round trip and removes the plan.

### Maintain a project

- Ask for a periodic [backlog check](../skills/manage-backlog/SKILL.md) to find waiting events
  that have occurred. You can schedule that request in your agent tool.
- Ask for an [audit](../skills/audit-product/SKILL.md) to find similar defects across the app.
  For example, check whether controls move when late data arrives. Verify the affected screens
  before assigning fixes.
- Ask [why a review missed a defect](../skills/improve-process/SKILL.md) to test the rule
  against the task that exposed the gap and a different task.

### Try a change to the skills

Point a scratch project at your branch or your clone instead of `main`:

```toml
[settings]
minimum_release_age_excludes = ["git::file:///path/to/karkas"]

[skills.karkas]
source = "git::file:///path/to/karkas"
path = "skills/*"
ref = "my-branch"
```

`mise install` takes the last commit of that branch. After another commit, run `mise skills upgrade`.
[A brief to try](briefs/weekly-planner.md).

For a disposable trial, the tester plays the product owner and records the sample choices.
Ask the project owner only about decisions that affect their project.

When agents repeat a mistake, prefer a lint rule or a check to another sentence in a skill.

### Publish a change to the skills

Merge it to `main`. New projects take it when they are created, others when they run `mise skills upgrade`.
Skills must work with the `AGENTS.md` and `specs/` of older projects, so keep the names of files and commands
that they mention.
