---
type: Playbook
description: For delivery agents publishing a report or checking an artifact upload.
---

# Publish evidence as GitHub PR artifacts

PR artifacts are the documents in the Artifacts tab of a pull request. GitHub Actions workflow
artifacts are a different feature. The rules for the content are in [Evidence](evidence.md).

The `gh pr-artifact` extension is in preview. Read `gh pr-artifact publish --help` first and follow it
where it differs from this page.

## Check access

```sh
gh pr-artifact --help
gh repo view OWNER/REPO --json viewerPermission
```

Uploading media needs write access to the repository that hosts the pull request. GitHub Enterprise
Server does not support it. Install the extension only with the user's consent:
`gh extension install github/gh-pr-artifact`.

## Choose names

Use one Markdown artifact for each kind of content that you have.

| Name                | Content                                          |
| ------------------- | ------------------------------------------------ |
| `verification`      | Check results, scenarios and gaps                |
| `linked-docs`       | Linked passages and the outcome of each check    |
| `visual-report`     | Screenshots before and after, recordings         |
| `review-list`       | Review findings that do not fit the description  |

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
  attached, so quote the lines you need from the log.

## Publish again after a new commit

The Artifacts tab and `list` without `--commit all` show the artifacts of the head commit. After
each push, publish every report under its name with the new head.

To keep a report that the commit cannot affect, reuse the published text. Its media are links to
uploaded files, so it needs no `--attach`.

```sh
gh pr-artifact view 123 NUMBER --repo OWNER/REPO --json body --jq .body > RUN/visual-report.md
```

Change the first line of its text, for example to "Captured on `TESTED_SHA`. Since then only the CI workflow
changed." Then publish it.

```sh
gh pr-artifact publish 123 --repo OWNER/REPO --commit HEAD_SHA \
  --name visual-report --body-file RUN/visual-report.md
```

## Check the result

A complete upload exits with 0 and prints `created` or `updated`. An error exit can still save the
artifact without some of its files. Read it back.

```sh
gh pr-artifact view 123 NUMBER --repo OWNER/REPO --json body,commitOid,url
```

`commitOid` must be the head commit. The body must name the tested commit, link every
image and have no local paths left. After a push, `gh pr-artifact list 123 --repo OWNER/REPO` must show every
report. Put each `url` in the `## Evidence` section of the description.

Uploaded files stay on GitHub even when the command fails, and a retry uploads them again. Find the
cause before you publish again.

Delete an artifact or change someone else's only when the user asks. If you published a secret,
tell the user at once: a new version leaves the old one in the edit history.
