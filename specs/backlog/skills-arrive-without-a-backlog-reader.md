---
worth: yes
next: decision
added: 2026-12-24
---

# A repository that adopts the skills has no backlog format or reader

Install `manage-backlog` in a repository without a task format and ask to record a defect. The skill sends
the agent to `specs/backlog/README.md` and `mise run backlog`, and neither exists. The format and the reader arrive
[with `onboard-project`](../../skills/onboard-project/references/project), but its instructions do not mention them.

Decide how the setup uses these files: copy them into the project, or run the scripts from the installed skill.
A copy stays under the project's control. A script in the skill gets our fixes.
