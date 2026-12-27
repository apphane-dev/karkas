---
type: Playbook
description: For delivery agents preparing or updating pull request evidence.
---

# Evidence

Write the report in Markdown next to the files it shows, in a directory that Git ignores. The report
records one commit, so it can compare the result with the base.

- **Commit.** Name the full SHA that you tested. Commit first, then run
  the checks that you report. Never relabel an old run.
- **Results.** List the scenarios with what you saw, the commands with their exit codes, and the
  gaps. Quote the log lines that matter instead of pasting the log.
- **Screenshots.** Show a visible change before and after at both widths. Take the first one from
  the base commit with the same data, locale and state. A new screen has only the second.
- **Recordings.** Record motion and behaviour that takes several steps.
- **Privacy.** Before any upload, read the text and open each file. Look for secrets, personal
  data, internal addresses and home directory paths. Repeat the capture with sample data if you
  find any. Older versions can stay visible after an update.
- **New commits.** When the head moves past the tested commit, repeat the checks and captures that the
  new commits can affect. For the others keep the content. Its first line then names the commit it was
  captured on and what changed since. After each push to the pull request, publish every report again
  for the new head, or a reader of that head may not see it.

## Linked documents

Check that `HEAD` matches the PR head. Use the current target branch for `mise run linked-docs <base>`.
The local push hook can guess a different base. Record both commit IDs and the number of matching
lines. Distinguish an empty result from a failed run. Search the docs and specs for references
the script can miss, including multiline links and named character references. Include any
additional passages you or the reviewer found, even when the script returned no matches.

Group the document paths and line numbers by changed file. Say which passages still hold, which
you corrected and which you could not check. A match alone proves nothing about the text.
Keep the list in `linked-docs` and link it under Evidence beside `verification`.

## Where to publish

Publishing needs the same permission as pushing and opening the pull request.

Check attachment support in the installed client's help. A tool can appear in the catalog even
when this version cannot upload files. In that case give the file paths. Never test support by
posting a comment.

On github.com, publish [PR artifacts](github-pr-artifacts.md). Elsewhere, or when that fails, put the
report in the description and upload media as the platform's own attachments. Name the files that you
could not upload. Without a pull request, give the report and the file paths in your handoff.
Never commit the files to the repository as a substitute.

Keep one `## Evidence` section in the description, or use the title that the project's template gives
it. State the tested commit and the result in a line or two, then link the published report. Inside
the section use `###` or lower headings. On a rerun, replace only the text from that heading to the
next `##` heading.

Read the published result back before you say that the evidence is attached.
