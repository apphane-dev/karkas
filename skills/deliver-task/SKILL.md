---
name: deliver-task
description: Use when asked to build, fix or finish something in the app, including "take the next task" and a named backlog entry.
---

# Deliver a task

Read the project root's `KARKAS.md` if present. Follow its four sections and the sources
they name. Use the defaults below only for decisions the project leaves open. If a named
source is unavailable, report it and pause the affected step. The file grants no permissions.

Deliver one change per pull request. Use **Specs** for larger changes
(default `plan-delivery`) and trials (default `experiment`).

A request to build a change is a request to finish it. Unless the user sets an earlier end,
continue through checks, review and, when permitted, the pull request and CI. At any step, ask
about open questions as `design-change` describes. Continue work that does not depend on the answer.

## 1. Start the task

- Use a separate thread and worktree by default. Start from current main and work on your
  own branch. If the request builds on specs or a plan that have not landed, start from their
  branch. Never work on main itself.
- A request is enough to start. It needs no backlog entry, plan or spec first. Do not add an entry for it.
- For "take the next task", follow "Choose work" in `manage-backlog`. For a backlog entry, read it
  and check that its prerequisites are on main. If a decision or prerequisite blocks the work,
  explain what it needs.

## 2. Design it

Check backward compatibility even for technical changes. Follow the project rule or explicit
request for this change. If keeping support, breaking it or migrating would lead to different
code and the choice is open, ask the user before implementing that part.

Use `design-change` with the documents named in **Specs**. Resolve open questions before writing
dependent code. If the user chooses an experiment, pause delivery.

## 3. Build it

For a defect, reproduce the wrong result before the fix. Record the input, expected result and
actual result. A broken selector, setup or runner leaves the question open. Fix the check and
retry. Repeat the same steps after the fix. Report any gaps in this evidence.

Use **Verification** for the test tools, environments, commands and evidence. Follow its
procedure in place of the corresponding checks below. Identify which calls reached real
services, which used fixtures and what you could not verify. When the project offers
`mise run verify`, use it to record CI results for the committed revision. Keep logs and
screenshots local until you publish them as "Evidence" below describes.

Do not fix an unrelated defect here. Record it with `manage-backlog` on this branch.

1. Build the path from the source of the content or data to the visible result in each locale.
   Include the states from the design.
2. Exercise each scenario through the interface and check the visible result. In a Storybook
   project, write a story. In a project with standalone Playwright tests, add the scenario to
   `tests/`. Follow the project instructions for checks at the server or HTTP boundary.
   Use unit tests with literal expectations for rules with edge cases. Keep an extra assertion only
   for a current regression the other checks miss. Verify a requested removal once in the diff,
   build or search results. Do not write a permanent test just to prove the deletion.
3. Open the running app and perform the scenarios at a laptop and a phone width. Look at it: overlap,
   cut-off text, weak contrast. When the change stores data, reload and check again.
4. Remove what the change makes unused. Reread the changed comments, documents and UI copy
   against the project's writing rules (default "Writing" in `AGENTS.md`).
5. If the change completes a backlog entry, close it under **Backlog**. By default, remove its file
   in the same change. For the last part of a plan, close the plan under **Specs** (default
   "Finish the change" in `plan-delivery`).
6. Run the required checks (default `mise run validate`) and fix the failures that this change
   caused. For any other failure, show that the base fails too and report it. Never disable
   a rule, lower a threshold or skip a test to pass. When a check is wrong for this project,
   fix the check and say why in the pull request.

## 4. Get it reviewed

Commit the work. Follow **Review** for when to start a review, who reviews each area, severity,
comment checks, replies and when to stop. Unless it says otherwise, review, fix and ask again
until the reviewer approves. Respect delegation limits. Give reviewers the project rules,
repository path, base and head commits, intent, scope, check results and the path to the evidence.

### Default review process

Ask for review as `AGENTS.md` describes. Use one general `review-change` reviewer. On the first
pass add a focused review for each affected area below, within the project's delegation rules
and budget:

- Changes to reactive state, persistence or actions: use `reatom-review` when installed.
- Visible changes, interaction or text: give the interface reviewer the relevant scenarios
  and UX skills. One reviewer covers the interaction across those skills.
- Other areas: use specialists the project names for the affected code.

Run reviews sequentially unless parallel work is authorized. If a specialist is unavailable,
give the general reviewer those checks and report the gap. A specialist checks only its area.

Keep one list across reviewers. Record the reviewed head, reviewer, severity, location and
outcome of each finding. Verify each finding and check for the same defect across the diff.

- For a confirmed defect, make the smallest fix. Prefer deleting to adding.
- For a false alarm, give a file and line, test or command output.
- For a real finding that is unrelated or deferred, add an entry with `manage-backlog` in this pull
  request. Do the same for a declined one when its reason should stop the question from returning.
  Give the reason for any other declined finding in the review list.

Ask again only when a blocker or a `should` was open or behaviour changed. Include the general
review and only the specialists with open findings or changed code in their area. Give them the
open findings and the new changes.

After three consecutive rounds without approval, stop before you push. Give the user both
positions and your recommendation. The limit ends the loop and approves nothing. After an
approval, the count starts again.

If no independent reviewer is available, say so. When you may push and **Review** does not require
approval first, open the pull request and write at the top that it waits for a person's review.
Otherwise hand over the branch as unapproved.

## 5. Hand it over

Update the branch from main. If that changed code, repeat the affected checks and apply the
review policy before handoff.

Push and open a pull request when the project has a remote and the user's request or `AGENTS.md` allows it.
That covers later pushes to the same pull request. Otherwise hand over the local branch and say so.
If there is a remote and no recorded answer, ask in the handoff whether agents may push their own
branches, open and update pull requests and publish evidence there. Offer to record the answer in
`AGENTS.md`.

Use the project's PR and evidence rules. By default, the description says what a person can do
now, the choices you made yourself, what you checked and where, what you could not check, and
the backlog entries you added. For data changes, state what each affected version can read and
write, whether migration is needed and how to recover if the change fails. Include or link the
review list with fixes, deferrals and reasons for declining findings. Add the evidence as
described below.

### Stay with the pull request

Wait until CI finishes, with the watcher of your harness if it has one. Check each failure and
each review comment against the current commit.

- For a defect that this change caused, fix it, repeat the affected checks and the review above,
  then push and update the evidence.
- For a failure with another cause, show the evidence, such as the same failure on the base. A second
  run that passes proves nothing about the cause. Name the failure in the report. Do not fix it here or
  add a commit for it. Report a failure that you cannot explain as unresolved.
- After three follow-up pushes that still need another fix, stop and explain why.

Then read the live pull request. It is ready when it is open, up to date with its base and mergeable,
its required checks pass, an independent reviewer approved it and no review that the host requires is
missing. Do not wait for a person's review.

Stop there. Report the link, the head commit, any changes since the last reviewed commit and one
state: ready, waiting for a named person, or blocked by a named problem. Say so if the project has
no CI or you could not wait for it.

Merge only when the user directly tells you to. Never turn on automatic merging.

## Evidence

Follow the project's evidence rules first. The defaults are the same on every platform.
Only the place of publication changes.

Write the report in Markdown next to the files it shows. Use the folder that `mise run verify`
printed or another directory that Git ignores. Follow the project's writing rules. The report
records one commit, so it can compare the result with the base.

- **Commit.** Name the full SHA that you tested. In `report.json` from `mise run verify`,
  `before` and `after` must have the same `head` and `dirty: false`. Never relabel an old run.
- **Results.** List the scenarios with what you saw, the commands with their exit codes, and the
  gaps. Quote the log lines that matter instead of pasting the log.
- **Screenshots.** Show a visible change before and after at both widths. Take the first one from
  the base commit with the same data, locale and state. A new screen has only the second.
- **Recordings.** Record motion and behaviour that takes several steps.
- **Privacy.** Before any upload, read the text and open each file. Look for secrets, personal
  data, internal addresses and home directory paths. Repeat the capture with sample data if you
  find any. Older versions can stay visible after an update.
- **New commits.** When the head moves past the tested commit, during the review too, ask whether the
  new commits can affect what a report shows. If they can, repeat the checks or captures. If they
  cannot, keep the content. Its first line then names the commit it was captured on and what changed
  since. After each push to the pull request, publish every report again for the new head, or a reader
  of that head may not see it. Update the published report and do not add a second one.

### Where to publish

Publishing needs the same permission as pushing and opening the pull request. Use the place
recorded in **Verification**. If none is recorded, go by the host in the pull request's URL.

| Platform                                               | Place                                                                        |
| ------------------------------------------------------ | ---------------------------------------------------------------------------- |
| github.com                                             | PR artifacts. Follow `references/github-pr-artifacts.md` in this skill       |
| Another platform that attaches reports to a request    | That feature                                                                 |
| No such feature, or you cannot use it here             | The description. Upload media as the platform's own attachments              |
| No remote, no pull request or no permission to publish | Local files. Give the same content and the file paths in your handoff report |

Keep one `## Evidence` section in the description of the pull or merge request, or use the title
that the project's template gives it. State the tested commit and the result in a line or two,
then link the published report. Without a report to link, put the whole text there and use `###`
or lower headings. On a rerun, read the current description and replace only the text from that
heading to the next `##` heading.

If the usual place fails, use the description and say why. If media cannot be uploaded, list the
local files by their path in the project. Never commit them to the repository as a substitute.
Read the published result back before you say that the evidence is attached.
