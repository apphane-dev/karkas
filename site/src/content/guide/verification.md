---
title: Deterministic checks
order: 10
part: check
summary: See which mistakes a command finds and what still needs a reviewer.
---

## Commands

The skill `onboard-project` carries [the scripts and the linter settings](https://github.com/apphane-dev/karkas/tree/main/skills/onboard-project/references/project) behind this table. Each check has a pass condition in code. `check:specs` needs the packages `marked` and `github-slugger`. Your project defines `mise run ci`. Let it run these checks with your own formatting, types, build and browser scenarios.

| Task          | What fails the check                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `check:specs` | A missing spec map or backlog guide, a Markdown spec without exactly one top-level title, or a broken local link or heading reference |
| `check:specs` | A duplicate or invalid scenario ID in a product heading, or a reference to an undefined scenario in prose                             |
| `check:specs` | An unreadable, incomplete or contradictory [glossary](#writing-rules) under the `<!-- glossary -->` marker                            |
| `backlog`     | An invalid task slug, missing title, repeated or unknown field, invalid date, or incompatible `worth` and `next` values               |
| `backlog`     | A malformed or repeated prerequisite, a dependency cycle, or open work that depends on a declined task                                |
| `oxlint`      | A correctness error, circular import or restricted named import from React                                                            |

`check:specs` also runs `backlog`. The checker reads local links in `KARKAS.md`. It skips external URLs and the original brief. A prerequisite missing from both the checkout and main counts as complete. See the [task format](/docs/specs/) for details.

The linter settings restrict named imports of `useState`, `useEffect`, `useLayoutEffect`, `useMemo`, `useCallback`, `useRef`, `useContext`, `useReducer`, `useImperativeHandle`, `useDebugValue` and `memo`. Reviewers check whether the model actually owns the state.

## Writing rules

A command decides whether the glossary is complete and free of contradictions. It cannot tell good prose from bad, so a reviewer does that.

| `check:specs` fails on                                                                 | A reviewer judges                                                         |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| A marker without a table right below it, or a second marker                            | Whether a definition is clear and a needed term is missing                |
| A missing column, a translation column without a language code, or a repeated language | Whether UI copy, specs and code use the terms and their translations      |
| A row with too many or too few cells, an empty term, meaning or translation            | Whether a synonym to avoid is wrong in this sentence                      |
| A term defined twice, or one translation for two terms in the same language            | Whether a comment explains a constraint or narrates the code              |
| A term that its own row tells people to avoid                                          | Whether a claim is true, and whether prose is concise and fits its reader |

Each message gives the file, line and fix.

```text
specs/product.md:14: ru "Неделя" already translates "Week" on line 12. Give each term its own translation.
```

The check compares words in any script and ignores case. Column headings can be in any language. On success it prints the number of glossary terms. If the count is 0, check that the marker is there and the table has rows. The last column always holds the words to avoid, whatever its heading says.

Mocked requests and in-memory queries leave live permissions and persistence unverified. Add scenarios for your own product. Use [the review rules](/docs/opinions/) to judge whether each assertion protects a current requirement.

## Factory checks

The Karkas repository tests these scripts. Its [eval helper](/docs/evals/) can detect changes to main, edits during read-only requests, invalid entries, an entry for an immediate request, missing plan files and incomplete delivery. A reviewer still checks the agent's actions and the result in the app.

## Keep a record

Run `mise run verify`. It runs `mise run ci`, saves its output and returns its exit status.

## Read a report

Open the printed folder under `.var/verification/`. Each run has a separate directory.

- `report.json` lists the command, timestamps, exit code, files and Git state before and after the checks. A missing revision appears as `null`.
- `checks.log` combines standard output and errors. Start at the first failing command.
- The variable `KARKAS_EVIDENCE` holds the path of the folder. Browser tests can save screenshots there.

If the tree was dirty, inspect the diff or rerun on a clean commit.

## Publish the evidence

The [evidence rules](/skills/deliver-task/#evidence) are the same on every platform. The report names the tested commit, the scenarios and the gaps. A visible change needs screenshots before and after. Motion or a flow of several steps needs a recording. Check each file for secrets and personal data before you upload it.

| Where the project lives           | Where the evidence goes                                       |
| --------------------------------- | ------------------------------------------------------------- |
| GitHub                            | PR artifacts, in the Artifacts tab of the pull request        |
| A platform with a similar feature | That feature                                                  |
| A platform without one            | The description, with media as the platform's own attachments |
| No remote or no pull request      | Local files, with the same content in the agent's report      |

The description has one Evidence section. It gives the result and links the report, or contains the whole report if there is nothing to link. After each push, the agent publishes every report again for the new head and replaces that section. It repeats a check or a capture that the new commits can affect. For the others, the first line names the commit they come from and what changed since. A reviewer compares the tested commit with the current one.

### Optional pull request evidence

Under **Verification** in `KARKAS.md`, enable only what you want to share. Everyone who can read the pull request can read these items. Older versions can stay visible after an update.

- `Original prompt: publish` lets reviewers compare the result with your request and each later message that changed the task.
- `Transcript: publish messages only` includes the conversation. `Transcript: publish in full` also includes tool calls, output and reasoning. Long output can hide secrets. If an agent wrote the brief, your request may be in another thread.
- `Journal snapshot: publish` shares the origin and merge decision described below.

For the prompt or transcript, add `, after approval` to check the text before each upload. If the prompt needs approval, the transcript does too because it can contain the prompt. The agent [marks each removal](/skills/deliver-task/#original-prompt-and-transcript) and withholds any text it cannot check in full.

### Origin and merge decision

Each worktree has a small journal in `.var/deliver-task/`. The agent adds a line when the work starts, when a message changes the task and when you decide about the merge. The journal task writes the lines and adds the time. If setup added it as `journal`, run `mise run journal --help` for examples. Otherwise [run the file by path](https://github.com/apphane-dev/karkas/blob/main/skills/deliver-task/references/work-journal.md#commands). The journal stays on your machine.

Before every push the script prints a snapshot from the journal. To publish it, set `Journal snapshot: publish` under **Verification** in `KARKAS.md`. The agent then publishes `origin-and-merge-decision` in the Artifacts tab and adds a summary and link under Evidence. If the artifact cannot be published, the description gives only the summary and the reason. In this example you decided to merge.

```json
{
	"startedBy": "agent-on-request",
	"mergeDecision": "merge",
	"decidedHead": "6dcb09b5b57875f334f61aebed695e2e4193db5e",
	"decidedOn": "2026-12-24",
	"standingMergePermission": "none"
}
```

| Key                       | Values                                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------------- |
| `startedBy`               | `person`, `agent-on-request`, `agent-own-initiative`, `agent-unknown-reason`, `automation` or `unknown` |
| `mergeDecision`           | `merge`, `hold`, `decline`, `pending` if you have not decided, `unknown` if your words are unclear      |
| `decidedHead`             | The full SHA of the commit that you decided on. Only with `merge`, `hold` or `decline`                  |
| `decidedOn`               | The day of your decision, or `unknown`. Only with `merge`, `hold` or `decline`                          |
| `standingMergePermission` | `granted` if you allowed merges in general, `none` if not, `unknown` if the agent cannot tell           |

Only your own words about this pull request count as a decision. A reviewer's approval, green CI and a general permission do not. After a push, `merge` goes back to `pending`, unless you said that it covers the new version. The snapshot gives nobody permission to merge, and it does not say whether the merge happened.

Without that setting, the snapshot stays local and the agent omits the summary and link. This choice is independent of the prompt and transcript settings. The prompt comes from the same journal, but only if you said yes to it. [The reference](https://github.com/apphane-dev/karkas/blob/main/skills/deliver-task/references/work-journal.md) lists the events and the commands.

### Commands for GitHub

On GitHub, the agent uses the `gh pr-artifact` extension, which is in preview. These documents are separate from GitHub Actions artifacts. Uploading media needs write access. If the extension or the access is missing, the agent uses the description and says why. See the [commands for GitHub](https://github.com/apphane-dev/karkas/blob/main/skills/deliver-task/references/github-pr-artifacts.md).

## Test the product

Use [accept-app](/skills/accept-app/) for product acceptance. List the scenarios you ran, observations, sample data, real services and gaps. Reload after saving. Advance the browser clock for date changes. Check a narrow screen and keyboard navigation. A successful build alone cannot tell you whether the app restored the right note.

Scroll partway down the page. Switch between short and long explanations and reset the choice. Repeat with the keyboard. Compare the scroll position and the next heading before, during and after each action. [Cumulative Layout Shift (CLS)](https://web.dev/articles/cls) can exclude shifts within 500 ms of a click or keypress.
