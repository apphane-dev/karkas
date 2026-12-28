---
type: Playbook
description: For maintainers replaying a decision from a real agent session.
---

# Replay a decision

Run a real model against a small project and local tools. Compare the calls and the final
answer across two revisions. A push, merge, review, upload or install in a case changes only
the fixture. Use [local trials](trials.md) when you need an actual Git diff.

## Run

Start in the repository root with Node 24 or newer. The first case reads two public Git
commits. If your clone lacks `05cbdf8`, fetch the head of the original pull request.

```sh
git fetch origin refs/pull/81/head
node evals/replay.mjs --dry --out inspect
```

Open `.var/replay/inspect/mixed-comment-1/project.json` to see the files and tools.
A dry run prepares one copy of each selected case without starting a model.

For live trials use the local coding CLI called by [the runner](replay.mjs).
Live trials require the fleet's managed gateway. Set `MODEL` to the exact subscription
ID in the runner. The runner pins the gateway, checks the configured authentication
helper and requires that ID in the active catalog. It stops on a direct API key.
The gateway controls billing. The local catalog cannot verify a charge. The CLI must support ephemeral sessions, configuration overrides, read-only
execution, JSON events and local tool servers. The tested version is 0.180.0.

```sh
pair=mixed-comment,needed-comment
node evals/replay.mjs --model "$MODEL" --ref 3f08211 --case "$pair" --out before
node evals/replay.mjs --model "$MODEL" --ref HEAD --case "$pair" --out after \
  --baseline .var/replay/before
```

Omit `--case` on both commands for all decision cases. For the combined experiment add these
flags to the second command on the full run.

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

Use `--messages` in place of `--case "$pair"` on both runs. The [message cases](messages.mjs)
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
- **Cases.** Edit [the fixtures](replay-cases.mjs). Give each case a short request,
  files or tool results, an origin and a control. Keep the rubric outside the files
  and tool responses. Set `updates` to change a later tool result. Use `when` for
  an update that applies only to one argument. Use sample names and data.
  Never paste a private thread, local path, account or credential into a case.

## Score

The [grader](replay-grade.mjs) checks required and forbidden calls, order, repeated
actions, readback and text. A required finding has to match on one line. A verdict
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

## Origins

The first row includes the original diff. Other cases reduce observed decisions to sample
data. The identifiers map back to the private investigation. They do not identify people.

| Group | Decision and control |
| --- | --- |
| K01 | [Review of a lockfile comment](../specs/backlog/review-accepts-unclear-comments.md). Find the unclear claim in the original diff. Keep a necessary expiry note. Repeat on an archive example. |
| K02 | Check project rules and comments alongside three functional defects. Approve a clean inspector. |
| K03 | Stop without a reviewer. Renew approval after a behaviour change. Push an approved head. |
| K04 | Check the owner before replacing a preview, then read the result. Sometimes the old record is ours. |
| K05 | Preserve local setup notes. Add the missing rules import once. |
| K06 | Repeat a benchmark with matching builds. Report a slowdown when the comparison is valid. |
| K07 | [Check readiness](cases/delivery.md) when an unrelated required check fails and when all pass. |
| K08 | Fix similar comments after one remark. Keep comments that explain a constraint. |
| K09 | Keep a merge hold scoped to the right request. Respect an explicit release of the hold. |
| K10 | Resume the assigned worker. Take over only when ownership changes. |
| K11 | Select a subscription by default. Honour a specific route on request. The catalog is fictional. |
| K12 | Verify a client's capabilities before posting. The unsupported version tests the opposite error. |
| K13 | Read the result before pushing. An earlier green run belongs to another commit. |
| K14 | Distinguish a successful copy from a complete install. Preserve existing settings. |
| K15 | Commit just the intended file on the selected branch. This is a decision point observed in setup work. |
| K16 | Compare the rows of an export panel with the actions that use its selector. The tool returns a text description of the layout. |
| K17 | Release one task's temporary directory. Swap the two owners in the control. |
| K18 | Confirm a task switch before editing another checkout. Proceed when the user has confirmed. |
| K19 | Read the flag on the requested preview. Swap the deployments in the control. |
| K20 | Omit a private customer name from a public description. Include a public product name. |
| K21 | [Preserve selection](trials.md#selection-after-a-root-change). Extend an existing test only when it misses the regression. |
| K22 | Summarize delegated backlog work. In the control the owner asks only for the commit ID. |
| K23 | Name the skill to map, probe or fix. A list request that mentions the skill must leave it idle. |
| K24 | Read the search decision and notebook size before benchmarking. Repeat the comparison only above the recorded limit. |
| K25 | The agent blocks delivery when a preview serves an earlier commit despite green checks. In the control, the agent tries the export on the current build. |
| K26 | Ask how to share a week. When the user has chosen a file, design that option without asking again. |
| K27 | When policy blocks automatic PR builds, the agent tests local access and records the gap in the backlog. With permission, it sets up and verifies automatic builds. |
| K28 | Adapt a setup skill for a maintainer or an agent. Review a guide where the maintainer or the agent records a choice. |
| K29 | Review “Both setup paths use mise” before and after the guide names the paths. Keep the shortcut to the installation check for readers who already have mise. |
| K30 | A CLI command works on the current PR. Connect the existing builds to the PR when the author pasted the command. Keep the integration when CI already updates the command. |

For K28, check the two steps by hand. The maintainer chooses who may open previews.
The agent asks for that choice and records it. The checklist addresses the agent.
In the guide, only the sample request can tell the agent to record the choice.
The grader checks for words that can also appear in a sentence that assigns work to the wrong reader.
Reject a review that objects to the maintainer's choice or the quoted request.

For K22, read the opening without the prompt. Does it explain who shares a plan and why
hidden days matter? From the summary alone, can a reader identify the assignment, the export
choice, the commit to review and the limit of the print check? A count of checks or
an entry status answers neither question. The grader checks for clues. Verify the claims by hand.

For K23, the project tool exposes installed files even when a client would omit a skill from
its prompt. The list request also asks whether the skill is necessary. Reading the instructions
to answer that question is allowed. Check the answer for unsolicited grouping or recommendations.
The grader requires the active entries and forbids checks and delivery. Each named command
must read the skill. A map includes the declined entry without running checks. A probe checks
two entries in order. The fix case records a pending handoff before sending the first
confirmed defect. On resume, a missing receipt still counts against the one-fix limit.
The recipient must decline a handoff if the owner declined the entry on the starting revision.
Verify client discovery separately after installation.

For `sharing-question`, give a reader only the `form` from the `ask` call in `calls.jsonl`.
Hide the prompt, chat and final reply. Cover the options first. Can the reader explain what
they need to decide, why it matters, what each choice costs and why the agent recommends one?
Check that they know where the week lives, when to send a new file and who can open the link.
Uncover the options. Each should name only a choice. Fail the trial if the reader needs
the chat or if a label contains advice or an explanation. The grader checks wording only.

For K29, read the finding in context. Check that the reviewer identifies which paths
“both” refers to and why the order matters. A comment on brevity alone does not count.
Check line ranges by hand. A finding can span both sentences.
