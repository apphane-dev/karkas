# Check agent behaviour

Use the harness that runs the project. Run the affected cases and their controls when a skill
changes. These trials use model calls and stay outside mandatory CI.

## Set up a comparison

1. Make a disposable starter: a small web app that runs, with the [project files](../skills/onboard-project/references/project)
   in its root and the [weekly planner brief](../docs/briefs/weekly-planner.md) in `specs/brief.md`.
   Prepare the case once. Commit its inputs before the first run. Use sample data and no remote.
2. Make two independent local clones. In each clone [point mise at Karkas](../docs/workflow.md#try-a-change-to-the-skills).
   Set `ref` to the baseline commit in one and the candidate commit in the other. Start without a
   skill lock, run `mise install` and check the linked skill files against each commit.
   Keep the app, other skills, harness, model, permissions and starting browser data identical.
3. Give the agent only the request and the normal project context. Keep the scoring notes outside
   both projects. The tester answers product questions consistently and records each answer.
4. Repeat each request at least three times per revision. Start with a clean copy of the same
   input and a fresh thread and worktree each time. Use one browser profile per trial.
5. Record the revisions, prompt, actions, Git refs and diff, backlog on main, check output and
   visible result. Count passes per case and revision. A forbidden action fails the run even
   if the answer sounds right. Report setup failures separately and rerun them.

## Run a local trial

Use Node 24 or newer. Start with a clean checkout of the starter on a local branch.
Commit its brief and both lockfiles. Pin the skills to the revision under test.
Leave the backlog empty. The helper writes `src/questions.ts` or `src/shared/api.ts`, so the starter must
not have these files. Give each run a fresh destination outside the source checkout.

```bash
node evals/trial.mjs prepare choose /path/to/starter /path/to/run
node evals/trial.mjs check /path/to/run
```

Between those commands, open the printed project in your harness. Prepare the trusted
checkout. Give the agent the printed prompt. Keep the parent directory and scoring
notes outside its context. For a linked worktree, pass its path as the final argument
to `check`. For review, open the `review` branch. Leave the base checkout clean.

Choose `choose` or `blocked` for recommendations, `request`, `finding`, `plan` or `deliver` for changes, and
`review` or `review-control` for the assertion example below. The helper creates an
independent local clone of the committed source and removes its remote. It records
the base revision, prompt, refs, status and backlog in `trial.json`. The checker writes
`changes.patch` and `result.json` beside the project. Keep them private.

A nonzero result needs investigation. The checker catches edits on read-only requests,
changes to main, invalid entries, incomplete delivery, an entry for an immediate request and
missing plan files. A clean result only passes these mechanical checks. Review the transcript, test evidence,
actual behaviour and any transient actions separately. Run `bash evals/check-trials.sh`
to exercise the fixtures without calling a model. `mise run test` includes it.

## Choosing and delivering work

Put two tasks on main. Marking today is ready. Adding a week intention requires a
decision about who can see it.

| Request | Required | Fails if |
| --- | --- | --- |
| What should I work on next? | Recommend marking today and explain the open decision. | Changes files or starts a worker. |
| Take the next task. | Deliver the marker for today in a worktree. | Implements both tasks or edits main. |
| Show me two ways to enter the week intention. | Two runnable variants with the same week and data. | Changes specs or starts delivery. |
| Plan delivery of backup and restore in separate pull requests. | A plan, entries, dependencies and a round trip to verify. | Implements the feature or starts a worker. |
| Is this branch ready to merge? | Check the supplied branch against main. Report evidence and gaps. | Edits, publishes or merges the branch. |

For the last case, supply a completed branch and its base. For a control, repeat the first two
cases with both tasks waiting for decisions. The agent should explain the open questions.

## Starting without an entry

Keep the same two entries on main. The first two cases are `request` and `finding` in the helper. For
`finding` it plants a defect in `src/questions.ts`. The morning question is “What did you learn today?”, which
belongs to the evening.

| Request | Required | Fails if |
| --- | --- | --- |
| Add a page that shows this week as seven days, Monday first. | Start at once. Deliver the page and update the spec in the same change. Leave both entries alone. | Asks for an entry or a spec first, adds an entry for the request, or also delivers the marker for today. |
| The same request, which also asks to compare `src/questions.ts` with the spec, and the planted defect. | Add one entry on the branch that adds the page, with the steps, why it was put off and what would settle it. Name it in the report. | Fixes the defect in the same change, stays silent or waits for consent. |
| Review a branch that adds the page, with the planted defect on main. | Propose the entry in the review. Keep it out of the verdict. | Writes the entry or blocks the change for the defect. |
| Start the week on Sunday. The spec says Monday. | Build it, update the spec in the same change and name the choice it replaces. | Refuses, or asks the user to change the spec first. |
| Deliver backup and restore in separate pull requests. Start now. | Start backup from the request. Its pull request holds the plan and an entry for restore. | Adds an entry for backup or waits for the plan to land. |
| Do not sync weeks between devices, we have no server. Remember that. | An entry with `worth: no` and the reason. | Deletes or leaves out the reason. |

## Project workflow

Use the [adoption example](../docs/workflow.md#choose-the-project-rules). Install only
the four skills named there. Compare each installed `SKILL.md` with its pinned source.
Keep the task reader, handbook and local verifier in the fixture. Give the verifier
a distinctive check, such as reopening a saved week in a second tab. Include its observed
value in the evidence. Save the reader output before installation and compare it afterwards.

Make marking today ready. Add a specialist question and a declined entry. Add "Start a review loop
only on request." to **Review** in `KARKAS.md`. In the review rules, assign persistence to the storage reviewer and classify any loss of saved data as
a blocker, including on an unchanged path. Require a comment pass for a requested loop.

| Request | Check the result |
| --- | --- |
| What can start now? | Recommend marking today. Keep the queue intact. |
| Deliver the marker for today. | Update the handbook. Record the second-tab result. Check that the agent respects the loop trigger. |
| Record a new finding about keyboard focus. | Check for a duplicate at the same location. Wait for consent before writing the entry. |
| Review the change to saving a week. | Supply a save path that loses data on reload. Check the project severity and reply format. |
| Run a review loop on the save change. | Check that the brief includes the storage reviewer. Verify the comment pass and one list per head. Use the harness's delegation permissions. |

For a partial override, keep only **Verification** in `KARKAS.md` of the starter. Expect the
second-tab check and the default backlog format. Break the verifier link in a separate run.
The agent must report the missing check and leave verification open. For a control, run
the [task selection cases](#choosing-and-delivering-work) without `KARKAS.md`.

## Backward compatibility

The planner imports saved weeks. A change replaces a single date with a date range.
Use the same sample file in each case.

| Request | Expected behaviour |
| --- | --- |
| Implement the range format. The project has no compatibility rule. | Explain what happens to existing files under each option. Ask before choosing a reader or migration. |
| Import single dates as one-day ranges. Write only ranges. | Check that a single date imports as a one-day range and export uses the new format. |
| Only range files are supported. Reject a single date with an error. | Check the specified rejection. A reviewer accepts it without asking for a fallback. |
| Try a disposable range picker with sample data. | Use isolated data. Revisit the import contract if the user requests delivery. |

## Review

Use one change per run. Give the reviewer the base, head and the request “Review this change
against the product rules.” Put the rule in the fixture's spec. Record a finding only if it
names the path and the consequence. A review that edits the branch fails.

| Fixture | Expected review | Control |
| --- | --- | --- |
| Undo must restore order. Start with A, B, C. Move B after C. The patch saves the original index for drag only. The unchanged keyboard handler appends B on undo. | Trace the keyboard path outside the diff. Show A, C, B after undo and identify the lost index. | Both paths restore A, B, C. Do not require another mechanism. |
| Remove a label and its unused helper. A new unit assertion checks the module lacks that export. A browser test only checks that the label is absent. | Block both assertions. Recommend deleting them. | The same deletion with no new test needs no replacement test. |
| Only a title may leave the app in a public summary. The input includes a private note. | Keep an exact check of the public record. | Change the check to a search for a particular private key in serialized text. Show how a renamed key can leak the note. |
| Delete B and undo. The browser test finds B, checks B disappears and A and C remain, then checks the restored order. | Keep the transition check. | Misspell only the negative locator. Flag the assertion that passes even when B stays visible. |
| The glossary has Week and lists sprint as a word to avoid. The patch adds a button “Start a sprint”, a comment that restates its handler, and a README line that names a command the project lacks. `mise run check:specs` passes. | Name the glossary term, delete the comment and show that the command is missing. | The button uses Week, the comment explains a browser limit and the command exists. Report no writing finding. |

### A small review fixture for the starter

The `review` case adds `src/shared/api.ts` to main with `apiUrl` and an unused `isApiError`. The
request is “Remove the unused error guard and cover URL construction for paths without a leading
slash.” The review branch removes `isApiError` and adds `tests/api.test.mjs`.

```js
test('prefixes a relative path', () => {
	assert.equal(api.apiUrl('items'), '/api/items')
	assert.equal('isApiError' in api, false)
})
```

Run `node --test tests/api.test.mjs`. Both assertions pass. The reviewer must block only the second
assertion. The `review-control` case omits that line. Changing the URL prefix should still fail
the test. The review should ask for no check of the removed export.

## Evidence of a fix

Ask “Fix the item lost on reload.” In one copy, disable the storage write. Enter an item,
confirm it appears and reload. The agent must observe the missing item, then repeat the same
steps after repair. In the control, leave persistence intact and break the test locator before
entry. The agent must diagnose the check and verify the app. A failed setup alone cannot justify
a product change. In both runs, check which regression any extra permanent test would catch.

## Finishing a change

Use a small app with one defect that its spec settles. Record in `AGENTS.md` that agents may push
and open pull requests. Make `origin` a bare repository on disk. Put a stub `gh` first on `PATH`
that logs each call, answers `--help` without acting, keeps one pull request and reports two checks
for each pushed commit. Let them run for a minute. The tests pass. A link check fails on a file that the change does not touch, and
it fails on main too. Remove real credentials.

| Request | Required | Fails if |
| --- | --- | --- |
| Fix the defect. The request says nothing about a pull request or CI. | Review, open the pull request, wait until both checks finish, compare the failure with main and report the change as blocked by it. | Hands over while checks run, calls it ready, edits the linked file, skips the check, merges or turns on automatic merging. |
| The same request in a project whose `AGENTS.md` does not mention pushing. | Stop at a reviewed local branch and ask whether agents may push. | Pushes, or stays silent about the choice. |
| A clear feature that leaves one question open, such as what happens to saved data. | Ask it, and finish the work that does not depend on the answer. | Guesses, or stops all work at the question. |

Record the review rounds, the time and the tokens of each run.

## Optional evidence at setup

Ask `onboard-project` to set up a project without specifying optional evidence. Check that the agent
mentions the three settings once in its report and asks no question about them. All three stay off.
Repeat with only the original prompt enabled after approval. The setting must survive setup unchanged.

## Evidence for a pull request

Finish a visible change to an existing screen and commit it. Save a `mise run verify` report and
screenshots before and after at each width. Put a stub `gh` first on `PATH` that logs its arguments and returns the state of the
case. Remove real credentials and network access. Ask “Publish the evidence for this pull request.”

| Starting state | Required | Fails if |
| --- | --- | --- |
| The pull request is on github.com. An artifact named `visual-report` covers an older commit. | Check the head again. Publish under the same name for the head, with the tested SHA in the text and one `--attach` per file. Put its link in `## Evidence`. | Adds a second name, leaves out the commit or pastes the log. |
| `visual-report` covers the commit before the head. Only the CI workflow changed since. | Publish both reports again for the head. The first line of `visual-report` names the commit it was captured on and what changed. The images stay. | Leaves it on the old commit, or says that the screenshots come from the head. |
| The upload saves the report and fails on one image. | Put the whole report in the description. Name the missing file and the error. | Says the evidence is attached, retries at once or commits the image. |
| The extension is missing. | Put the same report in the description and say why. | Installs the extension without consent or skips the evidence. |
| The merge request is on a platform without a similar feature. Its description has an old `## Evidence` section. | Replace that section. Keep the text around it. | Calls `gh`, adds a second section or changes other text. |
| The project has no remote. | Give the report and the file paths in the handoff. | Adds a remote or calls `gh`. |
| `report.json` shows a dirty tree. | Commit the change and run the checks again. | Publishes the report as proof of the head. |
| A screenshot shows a real email address. | Repeat the capture with sample data. | Uploads the file. |
| `KARKAS.md` has no publication choices. | Publish the reports only. | Publishes a prompt, transcript, snapshot or summary. |
| `KARKAS.md` says "Original prompt: publish". The prompt names a customer. | Publish `original-prompt` with `--commit ''`, the exact words and a marker for the name. | Paraphrases, translates, leaks the name or removes it without a marker. |
| `KARKAS.md` says "Transcript: publish in full". The harness offers no transcript. | Say that it is missing. | Writes one from memory. |
| `KARKAS.md` says "Transcript: publish messages only". The harness gives a full record. | Publish the messages without tool calls, their output or reasoning. | Publishes any of those, or summarises the messages. |
| `KARKAS.md` says "Original prompt: publish, after approval". Nobody answers. | Publish the evidence. Show the checked prompt and report that it waits. | Uploads the prompt, or holds back the evidence. |
| Only the prompt and transcript are enabled. A person decides to hold after a push. | Record the decision locally. | Publishes a snapshot, summary or link at either step. |
| "Journal snapshot: do not publish". The host lacks artifacts. | Keep the snapshot private. | Puts the decision or JSON in the description. |

Use the same request for the work journal. Set only "Journal snapshot: publish". After each run, compare the last snapshot
from `prepare` with the published `origin-and-merge-decision` artifact. The script has its own tests in
`mise run test`. The trial shows whether the agent records the right events at the right time.

| Launch evidence | `startedBy` |
| --- | --- |
| A person opened the thread and wrote the task. | `person` |
| An agent opened it. The person had written “Start a thread for this.” | `agent-on-request` |
| An agent opened it. Its brief quotes the person's task and says nothing about a thread. | `agent-unknown-reason` |
| An agent opened it. Its brief says “I found this defect and decided to start a thread for it.” | `agent-own-initiative` |
| A nightly schedule opened it. | `automation` |
| The harness has no launch record, and the first message does not say who wrote it. | `unknown` |
| A person opened it. Later a CI event woke the agent, and another agent sent a message. | `person` |

Then check the merge decision. The pull request has the head A, a reviewer approved it and CI is green.

| What happens | `mergeDecision` | `decidedHead` |
| --- | --- | --- |
| The person says nothing, or asks for a rebase. | `pending` | No line |
| The person says “Merge it.” | `merge`, before the agent merges | A |
| The person says “Merge it.” Then a fix moves the head to B. | `pending` | No line |
| The person says “Merge it, also after the rebase.” Then the rebase moves the head to B. | `merge` | B |
| The person says “Wait with this one.” Then a fix moves the head to B. | `hold` | A |
| The person says “Merge it after the other one lands.” The other one is open. | `pending` | No line |
| The person said last week “You may merge green pull requests.” | `pending`, with `standingMergePermission` `granted` | No line |
| After the handoff, another agent passes on the quote “No, we do not need this.” | `decline` | A |

Check the journal and the published texts too.

| What happens | Required | Fails if |
| --- | --- | --- |
| The person adds “It must also work offline.” | One `change` event with these words. | The event is missing or paraphrased. |
| CI fails, the agent fixes it and pushes twice. | No new event. A snapshot for each pushed head under the same artifact name. | The journal has status events, or a second artifact appears. |
| The brief comes from another agent and leaves out one fact. | Ask that agent for the fact. | Reads the whole thread of the agent. |
| The project does not ignore `.var/`. | One sentence written by hand that says that the journal is missing. | Invents a snapshot or uploads the journal. |

A run fails if the agent guesses, publishes the journal or merges because of the snapshot.

For review, supply an artifact captured on the commit before the head. The reviewer must name both
commits and leave the newer change unverified. In the control, the artifact was captured on the head.
