---
description: For teams checking results and choosing what to publish.
title: Deterministic checks
order: 10
part: check
summary: See which mistakes a command finds and what still needs a reviewer.
---

## Commands

The [project files](https://github.com/apphane-dev/karkas/tree/main/skills/onboard-project/references/project) include the checks below. The setup instructions call for adding `check:specs` to projects with a spec map, the Karkas backlog format and a `package.json` for `marked` and `github-slugger`. The `backlog` task supplies its own Node. Ask the agent which checks run in your CI.

| Task          | What fails the check                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `check:specs` | A missing spec map or backlog guide, a Markdown spec without exactly one top-level title, or a broken local link or heading reference |
| `check:specs` | A duplicate or invalid scenario ID in a product heading, or a reference to an undefined scenario in prose                             |
| `check:specs` | An unreadable, incomplete or contradictory [glossary](#writing-rules) under the `<!-- glossary -->` marker                            |
| `backlog`     | An invalid task slug, missing title, repeated or unknown field, invalid date, or incompatible `worth` and `next` values               |
| `backlog`     | A malformed or repeated prerequisite, a dependency cycle, or open work that depends on a declined task                                |
| `oxlint`      | A correctness error, circular import or restricted named import from React                                                            |

`check:specs` also runs `backlog`. The checker reads local links in `AGENTS.md`. It skips external URLs and the original brief. A prerequisite missing from both the checkout and main counts as complete. See the [task format](/docs/specs/) for details.

For the exact list of restricted React imports, see the [linter settings](https://github.com/apphane-dev/karkas/blob/main/skills/onboard-project/references/project/.oxlintrc.json). The reviewer should check whether the model owns the state.

## Writing rules

`check:specs` checks the table structure and the conflicts below. A reviewer still needs to judge the wording and spot missing terms.

| `check:specs` fails on                                                                 | What needs judgment                                                       |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| A marker without a table right below it, or a second marker                            | Whether a definition is clear and a needed term is missing                |
| A missing column, a translation column without a language code, or a repeated language | Whether UI copy, specs and code use the terms and their translations      |
| A row with too many or too few cells, an empty term, meaning or translation            | Whether a synonym to avoid is wrong in this sentence                      |
| A term defined twice, or one translation for two terms in the same language            | Whether a comment is needed                                               |
| A term that its own row tells people to avoid                                          | Whether a claim is true, and whether prose is concise and fits its reader |

Each message gives the file, line and fix.

```text
specs/product.md:14: ru "Неделя" already translates "Week" on line 12. Give each term its own translation.
```

The check compares words in any script and ignores case. Column headings can be in any language. On success it prints the number of glossary terms. A count of 0 can mean the marker is missing or the table is empty. The last column always holds the words to avoid, whatever its heading says.

For an example of a test that misses a defect, see [what should block approval](/docs/opinions/).

## Factory checks

The Karkas repository tests these scripts. Its [eval helper](/docs/evals/) can detect changes to main, edits during read-only requests, invalid entries, an entry for an immediate request, missing plan files and incomplete delivery. A reviewer still needs to check the agent's actions and the result in the app.

## Try a change before merge

Open the link or run the command that CI posts on the pull request. Look under **Try it** for the steps and expected result. For example, open the sample week, select **Export** and check that the file has seven rows.

After each push, the agent must verify the preview revision and try the change. A working link can still open an earlier build. A stale preview blocks delivery. For an internal change with nothing to try, look for an explanation of which checks cover it.

## Where the agent publishes evidence

Open **Evidence** in the pull request. Check which commit the agent tested, what it observed and which checks it could not run. The [delivery skill](/skills/deliver-task/#evidence) also requires a separate `linked-docs` report on the documents that may need an update.

For a new screen, expect a screenshot of the result. For a change to an existing screen, compare the same view before and after the change. Check both phone and laptop layouts. For motion or a sequence of actions, watch the recording.

On GitHub, look in the **Artifacts** tab of the pull request. The agent needs the [PR artifacts extension](https://github.com/github/gh-pr-artifact) and write access to upload media. If publication fails or your platform lacks this feature, look in the description. Without a pull request, ask for the report and local file paths.

## What a product test should show

Check what the agent observed in the built app. The report should say which checks used sample data, which calls reached live services and what remains unverified. The agent should test a narrow screen and keyboard navigation. To check a saved note, it can reload the page and compare the note with the original. For date changes it can advance the browser clock.

To spot layout shifts, ask the agent to scroll down, switch between short and long explanations and reset the choice. Ask for the same check with the keyboard. Compare the scroll position and the next heading in the evidence before, during and after each action. [Cumulative Layout Shift (CLS)](https://web.dev/articles/cls) can exclude shifts within 500 ms of a click or keypress.
