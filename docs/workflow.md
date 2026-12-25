---
type: Playbook
description: For maintainers installing, updating or changing process skills.
---

# Workflow

## Overview

Karkas gives a project what coding agents need to build and maintain it: specs, a backlog, process skills,
code rules, and checks. It does not run the agents. You work in a harness of your choice. T3 Code is the one
we design for, because it shows many threads side by side and lets an agent on one vendor's model ask
another vendor's model for a review.

[Set up the project](onboarding.md) and [choose a stack](stack.md) to match the brief.
Use `onboard-project` for custom commands, rules, optional checks and PR templates.

Run `mise run check:specs` for document links, scenario IDs, the glossary, task fields and dependencies.
Run `mise run verify` for the project CI checks and a local report under `.var/verification/`.
Agents publish the results by the [evidence rules](../skills/deliver-task/references/evidence.md). On GitHub
they use PR artifacts. Elsewhere they use a similar feature or the request's description.

## Read source first

The process skills are in [`skills/`](../skills). Each `SKILL.md` says when the skill applies and where its work ends.

The files for a project are in [`skills/onboard-project/references/project/`](../skills/onboard-project/references/project):

| File | Why it matters |
| --- | --- |
| `KARKAS.md` | Which project rules the skills use |
| `AGENTS.md` | Which skill applies when, who decides, who reviews |
| `specs/README.md` | Which document owns what |
| `specs/backlog/README.md` | What the backlog holds and the entry format |
| `.config/scripts/glossary.mjs` | Which glossary errors fail `mise run check:specs` |
| `.config/scripts/backlog.mts` | `mise run backlog` |
| `t3.json` | How T3 Code prepares a worktree and starts the app |

## Who owns what

| Part                                    | Owner       | How it changes                                             |
| --------------------------------------- | ----------- | ---------------------------------------------------------- |
| Process skills                          | Karkas      | `mise skills upgrade` in the project, a reviewable lock change |
| `KARKAS.md`, `AGENTS.md`, `specs/`, checks, `t3.json` | the project | edit it                                                    |

### Maintain an instruction

Put triggers, required steps, stop conditions and handoffs in the owning `SKILL.md`.
Link a detailed procedure at the step that needs it. Keep the file in that skill's
`references/` so a single-skill install works. Name a sibling only for a handoff.
Use the project procedure if the sibling is absent. Report an unmet prerequisite.

| Decision | Owner |
| --- | --- |
| Permissions and routing | Project AGENTS.md |
| Project settings and overrides | Project KARKAS.md |
| First specs, one interaction, disposable variants | `shape-product`, `design-change`, `experiment` respectively |
| Entry format and fields | Project backlog README and reader. `manage-backlog` handles consent, selection and unproven failures |
| Plan and closure | `plan-delivery`. `coordinate-work` checks live branches and passes decisions |
| Report content, publication and journal | [Evidence](../skills/deliver-task/references/evidence.md), [platform commands](../skills/deliver-task/references/github-pr-artifacts.md), [journal](../skills/deliver-task/references/work-journal.md) |
| Observations and judgment | `accept-app` collects results, `review-change` assesses proof, `audit-product` checks recurring problems |
| Setup and corrections | `onboard-project` adapts copies. `improve-process` tests a correction at its source |

Update the Russian entry and its digest together. English pages render the entry.
Explain choices and outcomes in both guides. Keep test expectations independent of
instructions. Run `mise run test` for reference reachability, project scripts, fixtures
and site checks. Use [context evidence](../evals/context.md) to compare the cost of
loading each entry and the files a particular task needs.

## Add the skills to a repository

Use mise 2026.12.9 or newer. Add the skills to your mise configuration, install them and commit the settings with
`.gitignore` and the lockfile. Then ask an agent to use [`onboard-project`](onboarding.md), which adds `KARKAS.md`, the backlog, the
rules and the scripts that the project lacks. The steps are the same in an empty repository.

Merge the following entries into your configuration. Keep any existing skill directories
and sync settings that your installer needs.

```toml
[settings]
experimental = true
lockfile = true

[settings.skills]
dirs = [".agents/skills", ".claude/skills"]

[skills.karkas]
source = "github:apphane-dev/karkas"
path = "skills/*"
ref = "main"
```

For a smaller set, replace the wildcard entry with one entry per skill. For example,
install `manage-backlog`, `design-change`, `deliver-task` and `review-change` to deliver
single tasks with your own planning process. Add `onboard-project` if an agent should also add the missing files.
Repeat this entry with each name and path.

```toml
[skills.manage-backlog]
source = "github:apphane-dev/karkas"
path = "skills/manage-backlog"
ref = "main"
```

Run `mise install` and `mise skills sync` in every clone and worktree. Add `.agents/skills/` and `.claude/skills/` to
`.gitignore`, because the links point at paths on your machine. mise also lists them in `.git/info/exclude`, but not when
the first sync runs in a linked worktree. If you keep your own skills there, ignore only the links and
`.mise-skills.json`. Commit `.gitignore` and the lockfile. To update the skills,
run `mise skills upgrade` and `mise skills sync`, then review the lockfile diff.

mise takes only commits that are at least 24 hours old, so a bad change can be found before a project gets it.
A project that wants our changes at once overrides that:

```toml
[settings]
minimum_release_age_excludes = ["github:apphane-dev/karkas"]
```

mise asks the GitHub API for the newest commit, and GitHub allows 60 anonymous requests an hour from one address.
A first install of our twelve skills made one request. With the UX skills from
[our `mise.toml`](../skills/onboard-project/references/project/mise.toml) it made 26. An install from a committed
lockfile made none. If an install fails with `403` from `api.github.com`, set `GITHUB_TOKEN` or wait an hour.

### Choose the project rules

Agents read `KARKAS.md` as instructions. Link to the rules you already maintain. Use
[this workflow](../skills/onboard-project/references/project/KARKAS.md) as a starting
point or include only the decisions you want to change. For writing, link your style guide or copy
the [Writing section](../skills/onboard-project/references/project/AGENTS.md#writing). The skills read
your existing glossary in its own format. For example, a project with
its own task format and verification skill can use this file.

```md
# Project workflow

## Backlog

Use [the task format](work/README.md) and `mise run queue`.
Check for duplicates by slug, location and symptom. Preserve specialist questions
and declined entries. Get the author's consent before writing a finding.

## Specs

Use [the handbook](handbook/index.md) for product rules, vocabulary and evidence.
Follow [the change process](handbook/changes.md) for trials, plans and closure.
Keep decision identifiers and links to evidence.

## Verification

Follow `verify-app` for setup, affected paths, saved data and service checks.
Run `mise run check` before submission. Report fixtures, real services and gaps.
Evidence: the merge request description, with media as attachments.

## Review

Follow [the review rules](AGENTS.md#review) for severity, specialists and replies.
Keep blockers on all reachable paths.
Track findings and the comment pass in one list per reviewed commit.
```

Each skill follows explicit project decisions before its defaults. Omit a setting,
section or the whole file to use the corresponding defaults. A missing referenced rule
or verifier leaves that step unresolved. Report it and continue independent work.
The file cannot authorize delegation, publication, merging or data deletion.

Use a reader that understands your task format. Our `mise run backlog` reads
[this format](../skills/onboard-project/references/project/specs/backlog/README.md).
Compare the task list before and after installation. Try a read-only request such as
“What can start now?” to check the recommendations.

To replace a whole skill, declare a local skill under the same name, for example
`[skills.deliver-task]` with `source = "path:skills/deliver-task"`.

## This is not spec-driven development

In spec-driven development someone writes a detailed spec first, and the agent turns it into a plan, tasks
and code. In Karkas the request drives the work, and the spec records what was agreed.

- **One request is enough to start.** The agent asks about the choices that lead to different features, builds
  the change and updates the spec in the same pull request.
- **Nothing is generated from a spec.** Editing `product.md` does not change the app.
- **A spec does not block a change.** It records earlier choices and shows what else to update. When you want
  something else, the agent changes the spec too.

A new product does start with short specs from the brief, because a sentence is cheaper to correct than an app.
After that each change updates them.

We work this way for three reasons. A long spec written before the code is full of guesses that look like
decisions. A spec that repeats the code drifts from it, so we keep only what the code cannot tell you: the rules,
the scenarios and the reasons for costly decisions. And a spec proves nothing about the app. Browser scenarios,
review and `accept-app` check the app itself.

## Defaults

**The harness runs the agents.** You see each thread, answer it and redirect it. A program that starts agents
in the background can do none of that, and works only for a project it starts from nothing.

**The backlog holds deferred work.** A request starts without an entry. Entries keep future plans, defects found
along the way, and declined ideas whose reason still stops the question from returning.
[The format](../skills/onboard-project/references/project/specs/backlog/README.md) lists where entries come from. Each one
is a file that any agent can read. The change that does the work deletes it.

**Say what before how.** `product.md` has no screens and no code in it. You can compare it with your brief, and
a tester can check the app against it without knowing how the app was built.

**Ask early, or record the guess.** An agent asks when the answers lead to different approaches, before it
writes code. When you tell it to decide, it lists its choices, and you correct a sentence and not a codebase.

**Backward compatibility is a decision per change.** Follow the project rule or the user's
explicit choice. Ask before coding if an open choice affects implementation. For data changes,
explain which versions can read and write, any migration and how to recover. A disposable
experiment can use a new format with isolated sample data. Revisit the decision for delivery.

**Design before code.** An agent names the empty and failed states and the owner of each fact first. These are
expensive to add to finished code.

**Each change gives a usable result.** It can deliver a complete article or a form that saves a record.

**Writing has rules in every stack.** `AGENTS.md` owns them. Code has no comment by default, because a
needless one does more harm than a missing one. Prose states checked facts for a named reader. The product spec holds a [glossary](../skills/onboard-project/references/project/specs/README.md#glossary)
with one meaning per term, its preferred translations and the synonyms to avoid. `mise run check:specs` fails on an
incomplete or contradictory entry. A reviewer judges comments, claims, tone and how the terms are used.

**Generated files live in `.var/`.** Scattered outputs need an ignore line each, and an agent does not know which
are safe to delete. [The rule](../skills/onboard-project/references/project/AGENTS.md#generated-files) names the exceptions.

**Commands first, opinions second.** `mise run validate` passes before the review, so a reviewer never spends a
round on something a linter can say.

**Another model reviews.** A model tends to accept the mistakes it makes. A finding needs a consequence, and
a follow-up stays on the open findings, or reviews never end. The loop ends at an approval. After three
rounds in a row without one, you get both positions and decide. Say in **Review** of `KARKAS.md` if your
project wants another limit or a loop only on request.

**Simplify the rule, not the code around it.** Agents answer a rare case with a mechanism, and the mechanism has
rare cases of its own. When a rule costs more than a person gains from it, the rule changes.

**Test the running app.** `accept-app` performs every scenario in the production build. For time-sensitive
behaviour it also advances the browser clock. Scenarios can all pass while the page left open since Friday fails
on Monday.

**A request to build is a request to finish.** The agent goes on through checks, review, the pull request and CI,
because a branch that nobody followed to a green check leaves that work to you. It asks about open
questions and continues work that does not depend on the answers. It stops earlier for a missing permission, or for a
review or check that it cannot settle, and names the reason.

**Pushing needs your permission.** The setup asks once and records the answer in `AGENTS.md`. Without an answer, the
agent stops at a reviewed local branch and asks.

**You merge.** Agents stop at a pull request, unless you directly tell one to merge.

## Not opinions

- The harness and the models. The skills name T3 Code tools only where they save a step.
- The component library. Choose it for the interaction.
- A single data source. Each application [picks its own](stack.md#choose-a-data-source).

## Workflows

### Develop a feature in an existing app

Suppose someone asks to share a week from a planner. The planner stores data in the browser.
Sharing a copy and editing together have different costs. The agent asks which result matters.

1. **"A copy. Let me try text and a file."** [Experiment](../skills/experiment/SKILL.md)
   gives you the same sample week in two previews. Try each on your phone. You can ask for
   another version without committing to delivery.
2. **"Plan the file option."** [Plan delivery](../skills/plan-delivery/SKILL.md) checks main.
   Exporting a readable file works on its own. Importing it into another planner needs the file
   format. You asked only for a plan, so both go to the backlog, and the import entry names the
   export entry in `after`. The plan describes how to verify the round trip. If you say "build the
   export now", work starts at once and only the import gets an entry. A single PR needs no plan file.
3. **"What can start now?"** [Coordinate work](../skills/coordinate-work/SKILL.md) checks
   dependencies, active branches and shared files. It recommends work and waits. Ask it to
   start work in parallel when you want more agents.
4. **"Deliver the export."** [Deliver task](../skills/deliver-task/SKILL.md) starts on main
   in a worktree and gets the affected areas reviewed. If agents may push, it opens a pull request
   and stays with it until CI finishes. Then it reports the result. After you merge,
   ask for an updated plan. The final delivery checks the round trip and removes the plan.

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

Use the [agent behaviour cases](../evals/README.md) to compare skill revisions in fresh threads.
Use `node evals/trial.mjs prepare` for a disposable fixture and `node evals/trial.mjs check`
to compare Git state and the backlog after the run.
Automate mechanical rules. Leave judgment calls to review. For example, a search can verify
a deletion once. A reviewer can decide whether a negative assertion protects a current restriction.

### Publish a change to the skills

Merge it to `main`. Projects take it when they run `mise skills upgrade`.
Skills must work with the `AGENTS.md` and `specs/` of older projects, so keep the names of files and commands
that they mention.
