---
worth: later
next: decision
added: 2026-12-28
---

# A pull request should open the changed site in one click

The [site workflow](../../.github/workflows/deploy.yml) publishes automatically from
`main`. To try a change before merge, a reader starts the Site action in the worktree
and opens the route from **Try it**.

The [publication rules](../../.config/agents/project.md#decisions) require explicit permission to publish
from a branch. The owner can allow a site preview for pull requests from this repository
or keep the site local. Before enabling publication, agree on who can open the link, the
cost limit and when to remove the build.

Verify that opening a PR links to the changed page, a push updates the served revision
and closing the PR retires the preview.
