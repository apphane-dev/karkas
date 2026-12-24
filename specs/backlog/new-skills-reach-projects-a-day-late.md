---
worth: later
next: decision
added: 2026-12-24
---

# A project cannot install a skill change until a day after the merge

mise uses only commits older than 24 hours by default. After a merge to `main`, `mise install` and
`mise skills upgrade` in a project still take the older commit. If `main` has no commit older than a day, the settings
from the setup page fail with "could not fetch skills". Seen with mise 2026.12.16 and a branch made on the same day.

The [settings we carry for a project](../../skills/onboard-project/references/project/mise.toml) turn the delay off for
Karkas with `minimum_release_age_excludes`. The setup page, the adoption guide, the README and
[the workflow](../../docs/workflow.md#add-the-skills-to-a-repository) do not.

Options: add the same line everywhere (recommended, one behaviour), or keep the delay as protection and say so in the
guide.
