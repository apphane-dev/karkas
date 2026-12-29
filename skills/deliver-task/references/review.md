---
type: Playbook
description: For authors requesting a review or resolving findings before handoff.
---

# Run the review loop

Choose a reviewer who did not write the change. Prefer a model from another vendor.

## Choose reviewers

Use one general `review-change` reviewer. On the first pass add a focused review for each
affected area:

- Changes to reactive state, persistence or actions: use `reatom-review`.
- Visible changes, interaction or text: give the interface reviewer the relevant scenarios
  and UX skills. Use one reviewer for the interaction across those skills.
- Other areas: use specialists the project names for the affected code.

Limit each specialist to its area. Give reviewers the project rules, repository path, base and head
commits, intent, scope, check results and the path to the evidence.

Keep one list across reviewers. Record the reviewed head, reviewer, severity, location and
outcome of each finding. Verify each finding.

- For a confirmed defect, make the smallest fix. Prefer deleting to adding.
- When that fix adds a mechanism, [weigh it first](../SKILL.md#weigh-a-fix-that-adds-a-mechanism).
- For a false alarm, give a file and line, test or command output.
- For a real finding that is unrelated or deferred, add a backlog entry in this pull
  request. Do the same for a declined one when its reason should stop the question from returning.
  Give the reason for any other declined finding in the review list.

Ask again when a blocker or a `should` was open or behaviour changed. Include the general
review and only the specialists with open findings or changed code in their area. Give them the
open findings and the new changes.

After three consecutive rounds without approval, stop before you push. Give the user both
positions and your recommendation. Never report a review that did not happen, and never treat a
limit as an approval.
