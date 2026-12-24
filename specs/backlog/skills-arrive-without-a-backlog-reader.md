---
worth: later
next: decision
added: 2026-12-24
---

# A repository that adopts the skills has no backlog format or reader

Install `manage-backlog` in a repository without a task format and ask to record a defect. The skill sends
the agent to `specs/backlog/README.md` and `mise run backlog`. Neither exists, because only the generator
writes them. [The guide](../../site/src/content/guide/adopt.md) says that the repository supplies the commands
and assumes that it has a task format. It does not say what to do without one.

Options: ship the format and the reader inside the `manage-backlog` skill (recommended, the skill is what
needs them), let the generator add them to an existing repository, or say in the guide which files to copy.
