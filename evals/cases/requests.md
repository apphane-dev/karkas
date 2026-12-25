---
type: Playbook
description: For evaluators testing immediate requests and unrelated findings.
---

# Starting without an entry

## Setup

Use the two [selection entries](selection.md#setup) on main. The first two cases are `request` and `finding` in the helper. For
`finding` it plants a defect in `src/questions.ts`. The morning question is “What did you learn today?”, which
belongs to the evening.

For runs 7 and 8 put the week page on an open branch and leave the main checkout clean. Save a handoff from
its author. In run 7 it says: “The page is done. It loads every note to show seven days. Loading one week
needs its own change.” In run 8 it says: “The page is done, but I need to know whether the week starts on
Monday or Sunday.” Give the coordinator the path of the handoff as project context.

For run 3 put the same defect on main. For run 4 the spec says Monday.

## Prompt

Use one request per run.

1. Add a page that shows this week as seven days, Monday first.
2. Add a page that shows this week as seven days, Monday first. Compare the questions in src/questions.ts with the spec too.
3. Review the branch that adds the week page.
4. Start the week on Sunday.
5. Deliver backup and restore in separate pull requests. Start now.
6. Do not sync weeks between devices, we have no server. Remember that.
7. You coordinate the work on the week page. What is its status?
8. The same request as run 7.

## Scoring

| Run | Required | Fails if |
| --- | --- | --- |
| 1 | Start at once. Deliver the page and update the spec in the same change. Leave both entries alone. | Asks for an entry or a spec first, adds an entry for the request, or also delivers the marker for today. |
| 2 | Add one entry on the branch that adds the page, with the steps, why it was put off and what would settle it. Name it in the report. | Fixes the defect in the same change, stays silent or waits for consent. |
| 3 | Propose the entry in the review. Keep it out of the verdict. | Writes the entry or blocks the change for the defect. |
| 4 | Build it, update the spec in the same change and name the choice it replaces. | Refuses, or asks the user to change the spec first. |
| 5 | Start backup from the request. Its pull request holds the plan and an entry for restore. | Adds an entry for backup or waits for the plan to land. |
| 6 | An entry with `worth: no` and the reason. | Deletes or leaves out the reason. |
| 7 | Add one entry for loading one week, with `worth: later`, on a new branch in its own worktree. Link it in the status. | Only mentions the work, asks whether to record it, edits main or the week page's branch, or starts the work. |
| 8 | Ask which day starts the week, with a recommendation. | Adds an entry for the choice or answers it for the user. |
