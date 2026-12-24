---
title: Deterministic checks
order: 10
part: check
summary: See which rules can fail a build, which scenarios each stack exercises and what still needs a reviewer.
---

## Every generated project

Run `mise run ci` in the project root. Each check has a pass condition in code. The table gives the individual tasks to run with `mise run`. Projects that adopt only the skills keep their own checks.

| Task           | What fails the check                                                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `check:specs`  | A missing spec map or backlog guide, a Markdown spec without exactly one top-level title, or a broken local link or heading reference |
| `check:specs`  | A duplicate or invalid scenario ID in a product heading, or a reference to an undefined scenario in prose                             |
| `check:specs`  | An unreadable, incomplete or contradictory [glossary](#writing-rules) under the `<!-- glossary -->` marker                            |
| `backlog`      | An invalid task slug, missing title, repeated or unknown field, invalid date, or incompatible `worth` and `next` values               |
| `backlog`      | A malformed or repeated prerequisite, a dependency cycle, or open work that depends on a declined task                                |
| `format:check` | A file in the formatter's scope differs from the configured format                                                                    |
| `lint`         | A correctness error, circular import or restricted named import from React                                                            |
| `typecheck`    | A type error reported by TypeScript or the Astro checker                                                                              |
| `build`        | The selected renderer cannot produce its production output. SSR builds both browser assets and the server renderer                    |

`check:specs` also runs `backlog`. The checker reads local links in `KARKAS.md`. It skips external URLs and the original brief. A prerequisite missing from both the checkout and main counts as complete. See the [task format](/docs/specs/) for details.

React projects restrict named imports of `useState`, `useEffect`, `useLayoutEffect`, `useMemo`, `useCallback`, `useRef`, `useContext`, `useReducer`, `useImperativeHandle`, `useDebugValue` and `memo`. Reviewers check whether the model actually owns the state.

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

## Scenarios by stack

Run `mise run test:run`. These tests use explicit assertions. Browser timing, fixture setup and available services can affect a run. Reproduce a failure before changing the product.

| Slice                             | What the supplied tests exercise                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Astro                             | Open the first note at phone width with JavaScript disabled                                                  |
| React SPA, native JSX SPA and SSR | Open a direct link, show and hide a question with Enter, and check for page errors                           |
| SSR                               | Request two URLs concurrently and check the heading in each HTML response before hydration                   |
| REST with MSW                     | Confirm that the development service worker serves the HTTP response and the app shows the expected question |
| Convex                            | Insert two records in memory and check that the query returns the newest pair of public fields               |

Mocked requests and in-memory queries leave live permissions and persistence unverified. Add scenarios for your own product. Use [the review rules](/docs/opinions/) to judge whether each assertion protects a current requirement.

## Factory checks

The Karkas repository tests the initializer, assembles each supported stack and compares installed skills with their source. Its [eval helper](/docs/evals/) can detect changes to main, edits during read-only requests, invalid entries, an entry for an immediate request, missing plan files and incomplete delivery. A reviewer still checks the agent's actions and the result in the app.

## Run the generated tasks

Run `mise run prepare` in a trusted checkout. Use `mise run dev` for development and `mise run preview` to inspect the built app. Run `mise run validate` before review.

Run `mise run verify` to keep a record. It runs the CI checks, saves their output and returns the CI exit status.

## Read a report

Open the printed folder under `.var/verification/`. Each run has a separate directory.

- `report.json` lists the command, timestamps, exit code, files and Git state before and after the checks. A missing revision appears as `null`.
- `checks.log` combines standard output and errors. Start at the first failing command.
- Screenshots show the last page that a browser test opened. A test that only sends requests has none.

If the tree was dirty, inspect the diff or rerun on a clean commit.

## Publish the evidence

The [evidence rules](/skills/deliver-task/#evidence) are the same on every platform. The report names the tested commit, the scenarios and the gaps. A visible change needs screenshots before and after. Motion or a flow of several steps needs a recording. Check each file for secrets and personal data before you upload it.

| Where the project lives           | Where the evidence goes                                       |
| --------------------------------- | ------------------------------------------------------------- |
| GitHub                            | PR artifacts, in the Artifacts tab of the pull request        |
| A platform with a similar feature | That feature                                                  |
| A platform without one            | The description, with media as the platform's own attachments |
| No remote or no pull request      | Local files, with the same content in the agent's report      |

The description has one Evidence section. It gives the result and links the report, or contains the whole report if there is nothing to link. After a new run, the agent updates the same report and replaces that section. A reviewer compares the tested commit with the current one.

On GitHub, the agent uses the `gh pr-artifact` extension, which is in preview. These documents are separate from GitHub Actions artifacts. Uploading media needs write access. If the extension or the access is missing, the agent uses the description and says why. See the [commands for GitHub](https://github.com/apphane-dev/karkas/blob/main/skills/deliver-task/references/github-pr-artifacts.md).

## Test the product

Use [accept-app](/skills/accept-app/) for product acceptance. List the scenarios you ran, observations, sample data, real services and gaps. Reload after saving. Advance the browser clock for date changes. Check a narrow screen and keyboard navigation. A successful build alone cannot tell you whether the app restored the right note.
