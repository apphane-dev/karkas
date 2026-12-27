---
type: Playbook
description: For maintainers installing, updating or changing process skills.
---

# Workflow

## Overview

Karkas gives a project what coding agents need to build and maintain it: specs, a backlog, process skills,
code rules, and checks. It does not run the agents. You work in T3 Code, which
shows many threads side by side and lets an agent on one vendor's model ask another vendor's model for a
review. [Another harness](../specs/product.md#who-it-is-for) may lack what a step needs.

[Set up the project](onboarding.md) and [choose a stack](stack.md) to match the brief.
Use `onboard-project` for custom commands, rules, optional checks and PR templates.

Run `mise run check:specs` for document links, scenario IDs, the glossary, task fields and dependencies.
Agents publish the results by the [evidence rules](../skills/deliver-task/references/evidence.md). On GitHub
they use PR artifacts. Elsewhere they use a similar feature or the request's description.

## Read source first

The process skills are in [`skills/`](../skills). Each `SKILL.md` says when the skill applies and where its work ends.

The files for a project are in [`skills/onboard-project/references/project/`](../skills/onboard-project/references/project):

| File | Why it matters |
| --- | --- |
| `AGENTS.md` | Which skill applies when, who decides, who reviews, which rules win over a skill |
| `specs/README.md` | Which document owns what |
| `specs/backlog/README.md` | What the backlog holds and the entry format |
| `.config/scripts/glossary.mjs` | Which glossary errors fail `mise run check:specs` |
| `.config/scripts/backlog.mts` | `mise run backlog` |
| `t3.json` | How T3 Code prepares a worktree and starts the app |

## Who owns what

| Part                                    | Owner       | How it changes                                             |
| --------------------------------------- | ----------- | ---------------------------------------------------------- |
| Process skills                          | Karkas      | `mise skills upgrade` in the project, a reviewable lock change |
| `AGENTS.md`, `specs/`, checks, `t3.json` | the project | edit it                                                    |

### Maintain an instruction

Put triggers, required steps, stop conditions and handoffs in the owning `SKILL.md`.
Keep mandatory rules in `SKILL.md`. A long command can cut off a reference before the agent sees the
rule. Link a detailed procedure at the step that needs it. Keep the file in that skill's
`references/` so a single-skill install works. Name a sibling only for a handoff.
State a fallback once, at the top of the skill. Add a condition only where the agent must act
differently and can tell which case it is in.

| Decision | Owner |
| --- | --- |
| Permissions, routing, overrides and [missing mise tasks](../skills/onboard-project/references/project/AGENTS.md#required-mise-tasks) | Project AGENTS.md |
| One interaction, disposable variants | `design-change`, `experiment` respectively |
| Entry format, when to add an entry, unproven failures | Project backlog README and reader |
| Splitting a request, closing a plan | `deliver-task` |
| Report content and publication | [Evidence](../skills/deliver-task/references/evidence.md), [platform commands](../skills/deliver-task/references/github-pr-artifacts.md) |
| Observations and judgment | `deliver-task` collects results, `review-change` assesses them |
| Setup | `onboard-project` adapts copies |

Update the Russian entry and its digest together. English pages render the entry.
Explain choices and outcomes in both guides. Keep test expectations independent of
instructions. Run `mise run test` for reference reachability, project scripts, fixtures
and site checks. Use [context evidence](../evals/context.md) to compare the cost of
loading each entry and the files a particular task needs.

### Decide who can start a skill

For each new skill and each change to its scope, write down a request that should start it and
the nearest request that should leave it idle. Consider the work the agent can start before
the user has another chance to decide.

Allow automatic selection when the request or an authorized workflow already identifies the
outcome and bounds the work. A long build can still belong to one requested fix. Require an
explicit invocation if choosing the skill would itself authorize any of these steps:

- Choose how many independent tasks to take on, or start a batch of workers.
- Spend a separate budget, such as a series of paid trials, beyond the requested task.
- Make an external commitment or an irreversible change that needs its own decision.

When the boundary is unclear, require an explicit invocation until the trigger is narrower.
If a skill offers several modes, apply the rule to the whole skill. A harmless default does
not make its other modes safe to select by inference. Invoking a skill never grants extra
permission to delegate, publish, merge or delete data.

| Skill | Selection | What bounds the work |
| --- | --- | --- |
| `design-change` | Automatic | Resolve questions about the proposed change. |
| `deliver-task` | Automatic | Deliver one requested change or take one ready task. |
| `review-change` | Automatic | Assess the assigned material without changing it. |
| `experiment` | Automatic | The user requests or accepts a trial for a specific choice. |
| `onboard-project` | Automatic | Set up the named project and ask about unresolved options. |
| `process-backlog` | Explicit | A sweep can turn one request into many checks and deliveries. |

For an explicit skill, set `disable-model-invocation: true` in the front matter and
`policy.allow_implicit_invocation` to `false` in its `agents/openai.yaml`. State the same
boundary in the entry and any project instructions. Show the command for each client
on the site. For example, use `/process-backlog map` in the slash menu and
`$process-backlog map` in the dollar menu. Check that the client includes the skill
instructions in the request it prepares for the model.
A mention in a question or another agent's suggestion does not count.

Record the decision here and in the [skill checks](../checks/skills.test.mjs). After
`mise skills sync`, check both installed copies. Test a named invocation and an ordinary
request such as “list the backlog”. Verify which skill the client exposes and which actions
the agent takes. A client that ignores the metadata relies on the written instruction.

## Add the skills to a repository

Use mise 2026.12.9 or newer. Add the skills to your mise configuration, install them and commit the settings with
`.gitignore` and the lockfile. Then ask an agent to use [`onboard-project`](onboarding.md), which adds the backlog, the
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
install `design-change`, `deliver-task` and `review-change` to deliver single tasks. Add
`onboard-project` if an agent should also add the missing files.
Repeat this entry with each name and path.

```toml
[skills.deliver-task]
source = "github:apphane-dev/karkas"
path = "skills/deliver-task"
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
A first install of our skills made one request. With the UX skills from
[our `mise.toml`](../skills/onboard-project/references/project/mise.toml) it made 26. An install from a committed
lockfile made none. If an install fails with `403` from `api.github.com`, set `GITHUB_TOKEN` or wait an hour.

### Choose the project rules

The rules in your `AGENTS.md` take precedence over a skill. Link to the rules you already maintain and
write down the decisions you want to change. [Our `AGENTS.md`](../skills/onboard-project/references/project/AGENTS.md)
is a starting point. For writing, link your style guide or copy the
[Writing section](../skills/onboard-project/references/project/AGENTS.md#writing). The skills read
your existing glossary in its own format. For example, a project with its own task format and
verification skill can add this.

```md
## Process

Deferred work follows [the task format](work/README.md). `mise run queue` lists it.
Get the author's consent before writing a finding.

[The handbook](handbook/index.md) owns product rules and vocabulary.
[The change process](handbook/changes.md) covers trials, plans and closure.

Follow `verify-app` for setup, saved data and service checks. Run `mise run check` before a review.
Put evidence in the merge request description.

[The review rules](handbook/review.md) set severity, specialists and replies.
```

No rule in a skill authorizes delegation, publication, merging or data deletion.

Use a reader that understands your task format. Our `mise run backlog` reads
[this format](../skills/onboard-project/references/project/specs/backlog/README.md).
Compare the task list before and after installation. Try a read-only request such as
“What can start now?” to check the recommendations.

The standard `deliver-task` and `review-change` skills use `mise run linked-docs <base>`.
If you install them separately, include the [task and script](tooling.md#linked-documents).
If your project uses its own report, adapt local copies of both skills and the evidence rules
to the command and output your project uses.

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

In a new product the first change starts the specs. After that each change updates them.

We work this way for three reasons. A long spec written before the code is full of guesses that look like
decisions. A spec that repeats the code drifts from it, so we keep only what the code cannot tell you: the rules,
the scenarios and the reasons for costly decisions. And a spec proves nothing about the app. Browser scenarios
and review check the app itself.

## Defaults

**T3 Code runs the agents.** You see each thread, answer it and redirect it. A program that starts agents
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
rounds in a row without one, you get both positions and decide. Say in `AGENTS.md` if your
project wants another limit or a loop only on request.

**Simplify the rule, not the code around it.** Agents answer a rare case with a mechanism, and the mechanism has
rare cases of its own. When a rule costs more than a person gains from it, the rule changes.

**Test the running app.** The agent performs the scenarios at a laptop and a phone width, looks at the result
and reloads after a change to stored data. A passing test does not show overlap or cut-off text.

**A request to build is a request to finish.** The agent goes on through checks, review, the pull request and CI,
because a branch that nobody followed to a green check leaves that work to you. It asks about open
questions and continues work that does not depend on the answers. It stops earlier for a missing permission, or for a
review or check that it cannot settle, and names the reason.

**Pushing needs your permission.** The setup asks once and records the answer in `AGENTS.md`. Without an answer, the
agent stops at a reviewed local branch and asks.

**You merge.** Agents stop at a pull request, unless you directly tell one to merge.

## Not opinions

- The models. Choose them in T3 Code.
- The component library. Choose it for the interaction.
- A single data source. Each application [picks its own](stack.md#choose-a-data-source).

## Workflows

### Develop a feature in an existing app

Suppose someone asks to share a week from a planner. The planner stores data in the browser.
Sharing a copy and editing together have different costs. The agent asks which result matters.

1. **"A copy. Let me try text and a file."** [Experiment](../skills/experiment/SKILL.md)
   gives you the same sample week in two previews. Try each on your phone. You can ask for
   another version without committing to delivery.
2. **"Deliver the file option."** [Deliver task](../skills/deliver-task/SKILL.md) starts on main
   in a worktree. Exporting a readable file works on its own. Importing it into another planner needs
   the file format. The agent builds the export and records the import in the backlog. It gets the
   affected areas reviewed. If agents may push, it opens a pull request and stays with it until CI
   finishes. Then it reports the result.
3. **"What can start now?"** After you merge, the agent runs `mise run backlog` on current main and
   recommends a ready entry. Ask for parallel work when you want more agents.

### Maintain a project

Ask the agent to compare the backlog with current main from time to time. It finds entries whose
question has an answer by now and events that have occurred. You can schedule that request in your agent tool.

Invoke [process-backlog](../skills/process-backlog/SKILL.md) by name. It separates the scope of a sweep from permission
to change the app. A map records the inventory, a probe checks selected entries, and a request
to fix delegates delivery to `deliver-task`. Limit entries and fixes separately. The agent reports
the stopping point and the evidence for each decision.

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
When a change affects them, follow [Backward compatibility](../AGENTS.md#decisions).
