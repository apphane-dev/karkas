---
type: Playbook
description: For authors requesting a review or resolving findings before handoff.
---

# Run the review loop

## Choose reviewers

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
