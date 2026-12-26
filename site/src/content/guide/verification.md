---
description: For teams checking results and choosing what to publish.
title: Deterministic checks
order: 10
part: check
summary: See which mistakes a command finds and what still needs a reviewer.
---

## Commands

The skill `onboard-project` carries [the scripts and the linter settings](https://github.com/apphane-dev/karkas/tree/main/skills/onboard-project/references/project) behind this table. Each check has a pass condition in code. `check:specs` needs the packages `marked` and `github-slugger`. Your project defines `mise run ci`. The agent can add these checks alongside formatting, type checks, the build and browser scenarios.

| Task          | What fails the check                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `check:specs` | A missing spec map or backlog guide, a Markdown spec without exactly one top-level title, or a broken local link or heading reference |
| `check:specs` | A duplicate or invalid scenario ID in a product heading, or a reference to an undefined scenario in prose                             |
| `check:specs` | An unreadable, incomplete or contradictory [glossary](#writing-rules) under the `<!-- glossary -->` marker                            |
| `backlog`     | An invalid task slug, missing title, repeated or unknown field, invalid date, or incompatible `worth` and `next` values               |
| `backlog`     | A malformed or repeated prerequisite, a dependency cycle, or open work that depends on a declined task                                |
| `oxlint`      | A correctness error, circular import or restricted named import from React                                                            |

`check:specs` also runs `backlog`. The checker reads local links in `AGENTS.md`. It skips external URLs and the original brief. A prerequisite missing from both the checkout and main counts as complete. See the [task format](/docs/specs/) for details.

The linter settings restrict named imports of `useState`, `useEffect`, `useLayoutEffect`, `useMemo`, `useCallback`, `useRef`, `useContext`, `useReducer`, `useImperativeHandle`, `useDebugValue` and `memo`. Reviewers check whether the model actually owns the state.

## Writing rules

A command decides whether the glossary is complete and free of contradictions. It cannot tell good prose from bad, so a reviewer does that.

| `check:specs` fails on                                                                 | A reviewer judges                                                         |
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

Mocked requests and in-memory queries leave live permissions and persistence unverified. The agent adds product scenarios. The reviewer checks [which requirement each assertion protects](/docs/opinions/).

## Factory checks

The Karkas repository tests these scripts. Its [eval helper](/docs/evals/) can detect changes to main, edits during read-only requests, invalid entries, an entry for an immediate request, missing plan files and incomplete delivery. A reviewer still checks the agent's actions and the result in the app.

## Where the agent publishes evidence

The [evidence rules](/skills/deliver-task/#evidence) are the same on every platform. The report names the tested commit, the scenarios and the gaps. A visible change needs screenshots before and after. Motion or a flow of several steps needs a recording. Before uploading, the agent checks each file for secrets and personal data.

| Where the project lives      | Where the evidence goes                                       |
| ---------------------------- | ------------------------------------------------------------- |
| GitHub                       | PR artifacts, in the Artifacts tab of the pull request        |
| Another platform             | The description, with media as the platform's own attachments |
| No remote or no pull request | Local files, with the same content in the agent's report      |

The description has one Evidence section. It gives the result and links the report, or contains the whole report if there is nothing to link. After each push, the agent publishes every report again for the new head and replaces that section. It repeats a check or a capture that the new commits can affect. For the others, the first line names the commit they come from and what changed since. A reviewer compares the tested commit with the current one.

### Commands for GitHub

On GitHub, the agent uses the `gh pr-artifact` extension, which is in preview. These documents are separate from GitHub Actions artifacts. Uploading media needs write access. If the extension or the access is missing, the agent uses the description and says why. See the [commands for GitHub](https://github.com/apphane-dev/karkas/blob/main/skills/deliver-task/references/github-pr-artifacts.md).

## How the agent tests the product

The agent runs product scenarios in the built app and reports observations, sample data, live services and gaps. It tests a narrow screen and keyboard navigation. To check a saved note, it reloads the page and compares the note with the original. For date changes it advances the browser clock.

To spot layout shifts, the agent scrolls down, switches between short and long explanations and resets the choice. It repeats the steps with the keyboard. It compares scroll position and the next heading before, during and after each action. [Cumulative Layout Shift (CLS)](https://web.dev/articles/cls) can exclude shifts within 500 ms of a click or keypress.
