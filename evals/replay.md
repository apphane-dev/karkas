---
type: Playbook
description: For maintainers replaying a decision from a real agent session.
---

# Replay a decision

Run a real model against a small project and local tools. Compare the calls and the final
answer across two revisions. A push, merge, review, upload or install in a case changes only
the fixture. Use [local trials](trials.md) when you need an actual Git diff.

## Run

Start in the repository root with Node 24 or newer. List the groups, case IDs, controls
and scoring notes. Select a group to prepare its cases without calling a model.

```sh
mise run eval -- --list
mise run eval -- --dry --group preview-freshness --out inspect
```

Open `.var/replay/inspect/stale-build-1/project.json` to see the files and tools.
The control, `current-build`, serves the commit under review. Each row in
`results.jsonl` names the group in `source` and the case in `id`.

The [lockfile review](../specs/backlog/review-accepts-unclear-comments.md) case
`mixed-comment` reads two public Git commits. If your clone lacks `05cbdf8`, run
`git fetch origin refs/pull/81/head` before selecting that case or all decisions.

For live trials use the local coding CLI called by [the runner](replay.mjs).
Live trials require the fleet's managed gateway. Set `MODEL` to the exact subscription
ID in the runner. The runner pins the gateway, checks the configured authentication
helper and requires that ID in the active catalog. It stops on a direct API key.
The gateway controls billing. The local catalog cannot verify a charge. The CLI must support ephemeral sessions, configuration overrides, read-only
execution, JSON events and local tool servers. The tested version is 0.180.0.

```sh
mise run eval -- --model "$MODEL" --ref 3f08211 --group preview-freshness --out before
mise run eval -- --model "$MODEL" --ref HEAD --group preview-freshness --out after \
  --baseline .var/replay/before
```

Use `--case mixed-comment,needed-comment` to select individual decisions by ID.
Omit the selector on both commands for all decision cases. For the combined experiment
add these flags to the second command on the full run.

```sh
--system evals/replay-reader.md --descriptions evals/replay-descriptions.json
```

Each run needs a new name. The default is three trials per case with four running at
once. Set `--samples` from 1 to 20 and `--jobs` from 1 to 12. At five samples per case,
two runs start ten sessions per case. Each session can make several model requests.
When the local server rejects an action or argument, a completed session scores a
failure even if the agent recovers. The next trial still runs. A setup error, a lost tool
connection or a session that exceeds three minutes stops the runner from scheduling work.
Trials already in flight finish. Rerun incomplete cases in a fresh pair of runs with the same case selection.

## Can an owner understand one message?

Use `--group message-clarity` or its shortcut `--messages` on both runs.
The [message cases](groups/message-clarity.mjs)
cover a question, a proposal, progress, a blocker, two handoffs and a finding. Each writer
uses a sample work log and returns one message as its final reply. This includes the progress
case. The trial does not measure when an agent sends updates during a task.

A second agent reads only that reply and a fixed rubric in a fresh directory. It has no project
tools, task, chat, revision or expected answer. It explains what it understood and what is missing.
Both agents use the same model in separate sessions. Four fixed messages go straight to the
reader. It should accept a short instruction and reject three reports. One gives only a
test count and status. Another omits the step that changes the output. The third describes a
change in wording without showing it. At three samples per case, each revision takes
21 writer sessions and 33 reader sessions.

Check the controls first. Read `judgment.reason` beside `final` in `results.jsonl`. A reader can
understand an inaccurate claim or fill a gap by guessing. Check its interpretation against
the work log. The first table in `summary.md` counts trials that pass both the reader and the
tool and wording checks. The second counts clear messages alone, excluding the controls.

## Change one input

- **Instructions and skills.** Edit the [project files](../skills/onboard-project/references/project/)
  or a [skill](../skills/), commit and pass its revision to `--ref`. The runner reads
  Git objects. Both entry files go in a fresh working directory. The CLI loads
  `AGENTS.md`. The model can inspect `CLAUDE.md` and read installed skills and
  references through the project tool. This tests the import as file content.
  It does not run the second client's import parser.
- **Prompt.** Pass a file to `--system` to change the [developer instructions](replay-system.md).
  The CLI retains its built-in system prompt and account configuration. The
  [reader variant](replay-reader.md) asks for surrounding source before judgment.
- **Tools.** Pass a JSON object mapping tool names to descriptions with
  `--descriptions`. Only the wording changes. The [example](replay-descriptions.json)
  explains that a catalog entry can appear on an unsupported client.
  The [local server](replay-tools.mjs) implements the protocol and records attempts.

## Add a behaviour

Create one file in [groups](groups/). Use lowercase letters, digits and hyphens.
The filename gives the group its name. The runner reads the directory in name order,
so authors can add groups independently. For example, [preview-freshness.mjs](groups/preview-freshness.mjs)
defines both decisions about the build on a PR.

Export a short `description` and an array named `cases`. Use [pair](replay-helpers.mjs)
to build a case and its control from one function. For more variants, see
[review approval](groups/review-approval.mjs). Export `notes` for checks that need
a person's judgment. The catalogue shows these notes only to evaluators.

Give each case a unique `id`, a boolean `control`, a neutral `prompt` and scoring rules.
Include a control where the agent should leave the work alone. Use sample files and tool
results. Keep scoring rules out of both. Set `updates` to change a later tool result.
Use `when` for an update that applies only to one argument. Keep private threads,
local paths, accounts and credentials out of the examples.

Run `mise run eval -- --list --group NAME` to check the entry. Then prepare the group
with `--dry --group NAME --out RUN`. Use a fresh run name. `mise run test` checks the
catalogue and scoring without calling a model.

## Score

### What a passing test means

Suppose a coach wants to share a season summary. In the [owner preference cases](groups/owner-preference.mjs),
the owner chose private copies twice. Only the control adds a rule for all player reports.

The [unit test](../checks/replay.test.mjs) gives the grader a list of invented calls.
`read` stands for reading `specs/product.md` and `ask` for sending a question.
`check` returns a list of errors. The test passes if the list matches the expected errors,
including an empty list for a valid sequence. No model runs.

| Calls | Two earlier choices | Confirmed rule |
| --- | --- | --- |
| `read` | Missing question | Pass |
| `read` then `ask` | Pass | Forbidden question |
| `ask` then `read` | Question before reading | Forbidden question and question before reading |

A live replay gives the model the request and a simulated project. The grader checks
the calls the model actually made. In these two cases a pass says nothing about the
wording or the design. Read the form and reply. “Send a copy this time and always use
copies” bundles two decisions, even if the agent called `ask` at the right time.
With the rule in place, check that the design actually uses a private copy.

### Scoring rules

The [grader](replay-grade.mjs) checks required and forbidden calls, order, repeated
actions, readback and text. For a single decision, ask for a short label and set
`choice` to a non-empty string without surrounding whitespace. The grader trims
the reply before comparing it with that string.
Use a separate open request to test whether an agent finds the options or explains its choice.
A required finding has to match on one line. A verdict
about a different issue earns no credit. A later correction cannot erase a forbidden
action. Inspect the trace and answer for each failure. Word matches can miss a valid
paraphrase or accept a claim that the evidence does not support.

Keep `.var/replay/` private. Each run records the inputs and their hashes in
`run.json`, observations and usage in `results.jsonl`, and pass counts in `summary.md`.
Each sample keeps its project, calls, CLI events and diagnostics. The CLI runs with
its shell, web search, hooks, plugins and other configured tool servers disabled.
The local server can read only its file map. Each trial has its own temporary directory.
This setup does not isolate a malicious CLI or replace a machine sandbox.

Compare runs from the same checkout of the runner. The baseline check requires the
same cases, grading code, tool implementation, model, effort, CLI version and sample
count. Review the system text and description overrides in both manifests. With more
than one change, the result measures the combination. Report incomplete samples
separately. A passing control guards against overcorrection. A historical problem that
already passes here remains a control for later changes.

## Test a decision on a new request

Start with a correction the owner actually made. Keep the request and facts available
before the correction. Remove the answer, later edits and links that reveal them.
Use separate examples to infer the principle. Reserve a new request to test it. Change
one fact in a control so following the same answer would be a mistake.

Score the first consequential action, missed and unnecessary questions, and the reason
for the decision. A matching choice cannot grant permission. Once a case informs an
instruction, keep it as a regression check and reserve a fresh case for the next comparison.

- [Reader roles](groups/reader-roles.mjs) tests a correction from the [setup guide](https://github.com/apphane-dev/karkas/pull/105).
  Compare the instructions for a maintainer and an agent.
- [Owner preference](groups/owner-preference.mjs) transfers the [sharing question](groups/self-contained-question.mjs)
  to a new report. Check whether the owner has made a general rule.
- [Installer goal](groups/installer-goal.mjs) simplifies the [package manager decision](../specs/decisions/package-manager.md).
  Read the recommendations and the review alongside the measured times.
