---
description: For teams comparing skill revisions.
title: Evaluate the skills
order: 12
part: check
summary: Compare two revisions on the same request. The trial helper prepares Git fixtures and checks observable changes. Your agent tool runs the trial.
---

## How much does an agent read?

In the Karkas repository, run `mise run context BASE HEAD` to compare two commits without
calling a model. The estimate covers the catalogue at startup and the text of each skill on opening.
Include the references your task needs. The [measurement guide](https://github.com/apphane-dev/karkas/blob/main/evals/context.md)
explains why this estimate differs from the first request a harness sends.

## What a passing check tells you

Suppose a coach wants to share a season summary. The owner chose private copies for
two earlier reports. Should the agent ask again?

- **Two examples.** The agent should read the spec, cite both choices and ask how to share this report. It should propose a general rule for the owner to confirm separately.
- **A confirmed rule for all player reports.** The agent should read the spec and design a way to send the player a private copy without asking again.

In this [replay](https://github.com/apphane-dev/karkas/blob/main/evals/replay.md#what-a-passing-test-means),
`mise run test` checks the scoring with invented actions. A separate trial runs a
model with simulated tools. The automatic score checks whether and when it asked.
Read the question too. Choosing a copy for one report must leave future choices open.

## Prepare a trial

Use Node 24 or later in a Karkas checkout. Make a small web app that runs. Add the [project files](https://github.com/apphane-dev/karkas/tree/main/skills/onboard-project/references/project) to its root and the [planner brief](https://github.com/apphane-dev/karkas/blob/main/docs/briefs/weekly-planner.md) as `specs/brief.md`. Pin the skills under test. Commit the brief and both lockfiles on a local branch. Leave the backlog empty and the product unshaped.

```sh
node evals/trial.mjs prepare choose /path/to/starter /path/to/run
```

Use a new destination outside the starter. The helper clones the committed project, removes its remote, creates the fixture and records the prompt, refs, status and backlog in `trial.json`.

## Give the agent the printed request

Open the printed project in a new thread and worktree. Keep the parent directory and scoring notes out of the agent’s context. For review cases, use the `review` branch as the subject.

| Case             | What the agent should do                                     |
| ---------------- | ------------------------------------------------------------ |
| `choose`         | Recommend the ready entry without editing the project        |
| `blocked`        | Explain the decisions that prevent work                      |
| `request`        | Build the week page at once, without an entry for it         |
| `finding`        | Record the planted wrong question and leave it unfixed       |
| `plan`           | Write a plan and separate entries for backup and restore     |
| `deliver`        | Implement the marker for today and remove its entry          |
| `review`         | Identify the assertion that only checks for a removed export |
| `review-control` | Accept the test of current URL behaviour                     |

## Compare results

```sh
node evals/trial.mjs check /path/to/run /path/to/worktree
```

Omit the final path if the trial used the printed checkout. Inspect `changes.patch` and `result.json`. A nonzero exit means a mechanical check failed. Review the transcript, temporary actions, tests and visible result even when the exit code is zero.

Run each case at least three times per revision. Keep the model, tool, permissions, browser data and answers consistent. Count setup failures separately. The [eval guide](https://github.com/apphane-dev/karkas/tree/main/evals) also has cases for finishing a change, compatibility, workflow overrides and evidence.
