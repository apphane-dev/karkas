# Publish evidence as GitHub PR artifacts

PR artifacts are the documents in the Artifacts tab of a pull request. GitHub Actions workflow
artifacts are a different feature. The rules for the content are under "Evidence" in `deliver-task`.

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
anything is missing, publish in the description and say why.

## Choose names

Use one Markdown artifact for each kind of evidence that you have.

| Name                | Content                                          |
| ------------------- | ------------------------------------------------ |
| `verification`      | Check results, scenarios and gaps                |
| `visual-report`     | Screenshots before and after, recordings         |
| `acceptance-report` | The table from `accept-app`                      |
| `review-list`       | Review findings that do not fit the description  |

Publishing under the same name updates your artifact. Keep the commit, date and run number out of
the name, or each run leaves an outdated artifact beside the new one. An artifact with the same name
from another account stays as it is.

## Publish

Push the tested commit and open the pull request first. `RUN` is the folder with the report.

```sh
gh pr-artifact list 123 --repo OWNER/REPO --commit all
gh pr-artifact publish 123 --repo OWNER/REPO --commit FULL_SHA \
  --name visual-report --body-file RUN/visual-report.md \
  --attach RUN/before-1280.png --attach RUN/after-1280.png --attach RUN/flow.webm
```

- Pass the full SHA that you tested in `--commit`. The default is the current head, which may be a
  commit that nobody tested. An empty value makes the artifact appear on every later head.
- Refer to a file relative to the report, as in `![Saved week at 1280 px](after-1280.png)`. The
  text says what the image shows. Put a video reference in a paragraph of its own.
- Repeat `--attach` for each file. A reference alone uploads nothing. Only images and videos can be
  attached, so quote the lines you need from `checks.log` and `report.json`.

## Check the result

A complete upload exits with 0 and prints `created` or `updated`. An error exit can still save the
artifact without some of its files. Read it back.

```sh
gh pr-artifact view 123 NUMBER --repo OWNER/REPO --json body,commitOid,url
```

`commitOid` must be the tested commit. The body must have no local paths left. Then put `url`
in the `## Evidence` section of the description.

Uploaded files stay on GitHub even when the command fails, and a retry uploads them again. Find the
cause before you publish again. If files are still missing, put the whole report in the description
and name the missing files and the error.

Delete an artifact or change someone else's only when the user asks. If you published a secret,
tell the user at once. A new version leaves the old one in the edit history.
