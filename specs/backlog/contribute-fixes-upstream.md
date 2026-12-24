---
# For maintainers deciding how to handle dependency defects.
worth: yes
next: decision
added: 2026-12-24
---

# A defect in a dependency gets fixed at its source

When work finds a defect or a gap in a dependency, the agent prefers a fix there to a permanent workaround here:

1. Reproduce it in isolation.
2. Check whether the project already knows about it.
3. Prepare an issue or a pull request that follows the contribution rules of that project. Keep private details out.
4. Show it to the user. Posting to another project needs their approval.

A local workaround names the upstream reference and says when to remove it.

This belongs in several skills: `deliver-task` when a workaround appears, `review-change` when a workaround has no
upstream reference, and `improve-process`. Change them together, with their Russian pages.

Decide first: do we track an open contribution as an entry with `next: signal` that asks to remove the workaround after
a release? Recommended: yes. The backlog has that value already, and nothing else would remind anyone.
