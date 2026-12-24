---
type: Playbook
description: For delivery agents publishing a report or checking an artifact upload.
---

# Publish evidence as GitHub PR artifacts

PR artifacts are the documents in the Artifacts tab of a pull request. GitHub Actions workflow
artifacts are a different feature. The rules for the content are in [Evidence](evidence.md).

The `gh pr-artifact` extension is in preview. Read `gh pr-artifact publish --help` first. If it
disagrees with this page, follow the help.

## Check access

```sh
gh pr-artifact --help
gh repo view OWNER/REPO --json viewerPermission
```

Uploading media needs write access to the repository that hosts the pull request. GitHub Enterprise
Server does not support it. If the extension is missing, give the user the command
`gh extension install github/gh-pr-artifact` and install it only with their consent. While
anything is missing, publish in the description and say why. Never put a transcript or
snapshot JSON there. If the project enabled the snapshot, give only the summary and the reason.

## Choose names

Use one Markdown artifact for each kind of content that you have.

| Name                | Content                                          |
| ------------------- | ------------------------------------------------ |
| `verification`      | Check results, scenarios and gaps                |
| `visual-report`     | Screenshots before and after, recordings         |
| `acceptance-report` | The table from `accept-app`                      |
| `review-list`       | Review findings that do not fit the description  |
| `origin-and-merge-decision` | Journal snapshot in a JSON code block, if enabled |
| `original-prompt`   | The original prompt, if the project keeps it     |
| `transcript`        | The transcript, if the project keeps it          |

Publishing under the same name updates your artifact. Keep the commit, date and run number out of
the name, or each run leaves an outdated artifact beside the new one. An artifact with the same name
from another account stays as it is.

## Publish

Push the commit and open the pull request first. `RUN` is the folder with the report.

```sh
gh pr-artifact list 123 --repo OWNER/REPO --commit all
gh pr-artifact publish 123 --repo OWNER/REPO --commit HEAD_SHA \
  --name visual-report --body-file RUN/visual-report.md \
  --attach RUN/before-1280.png --attach RUN/after-1280.png --attach RUN/flow.webm
```

- Pass the full SHA of the pull request's head in `--commit`. The text of the report names the commit
  that you tested. An empty value makes the artifact appear on every later head without a check.
- Refer to a file relative to the report, as in `![Saved week at 1280 px](after-1280.png)`. The
  text says what the image shows. Put a video reference in a paragraph of its own.
- Repeat `--attach` for each file. A reference alone uploads nothing. Only images and videos can be
  attached, so quote the lines you need from `checks.log` and `report.json`.

## Publish again after a new commit

The Artifacts tab and `list` without `--commit all` show the artifacts of the head commit. After
each push, publish every report under its name with the new head.

If you captured a report again, publish it as above. If the commit cannot affect what the report
shows, reuse the published text. Its media are links to uploaded files, so it needs no `--attach`.

```sh
gh pr-artifact view 123 NUMBER --repo OWNER/REPO --json body --jq .body > RUN/visual-report.md
```

Change the first line of its text, for example to "Captured on `TESTED_SHA`. Since then only the CI workflow
changed." Then publish it.

```sh
gh pr-artifact publish 123 --repo OWNER/REPO --commit HEAD_SHA \
  --name visual-report --body-file RUN/visual-report.md
```

## Publish a text that belongs to no commit

The snapshot of the work journal, the original prompt and the transcript are not reports on a commit.
`deliver-task` says when to publish each. Run the snapshot example only with "Journal snapshot: publish" in **Verification**.
Pass an empty commit, so that the artifact stays in the list
after new commits. The JSON goes in a code block, because an artifact is Markdown or HTML.

After each push and each decision, prepare the enabled snapshot for the current PR head. Use the
[journal command](work-journal.md#commands) for the project. This example uses `jq` to check the
fresh output. Stop on any error. Never publish a saved snapshot after a failed export.

```sh
snapshot=$(mise run journal prepare HEAD_SHA PERMISSION) &&
  printf '%s\n' "$snapshot" | jq -es '
    length == 1 and (.[0] | has("startedBy") and has("mergeDecision") and has("standingMergePermission"))
  ' >/dev/null &&
  printf '```json\n%s\n```\n' "$snapshot" > RUN/origin-and-merge-decision.md &&
  gh pr-artifact publish 123 --repo OWNER/REPO --commit '' \
    --name origin-and-merge-decision --body-file RUN/origin-and-merge-decision.md
```

If the project enabled the prompt, update it when a message changes the task.

The whole text is the body, because only images and videos can be attached. GitHub documents no
maximum size for a body. If a long transcript fails, treat it as one that the platform cannot take.

The rules on this page about commits and local paths are for reports. When you read one of these texts
back, `commitOid` must be empty and the text must match your file.

## Check the result

A complete upload exits with 0 and prints `created` or `updated`. An error exit can still save the
artifact without some of its files. Read it back.

```sh
gh pr-artifact view 123 NUMBER --repo OWNER/REPO --json body,commitOid,url
```

For a report, `commitOid` must be the head commit. The body must name the tested commit, link every
image and have no local paths left. After a push, `gh pr-artifact list 123 --repo OWNER/REPO` must show every
report. Put each `url` in the `## Evidence` section of the description.

Uploaded files stay on GitHub even when the command fails, and a retry uploads them again. Find the
cause before you publish again. If files are still missing, put the whole report in the description
and name the missing files and the error.

Delete an artifact or change someone else's only when the user asks. If you published a secret,
tell the user at once. A new version leaves the old one in the edit history.
