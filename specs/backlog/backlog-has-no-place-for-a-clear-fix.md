---
# For maintainers deciding how to record defects with a known fix.
worth: later
next: decision
added: 2026-12-24
---

# An agent cannot record a defect whose fix is already clear

An agent finds a defect with one obvious fix. Until the user sets `worth`, it stays `later`, and `later` excludes
`next: ready`. The other values are false: there is no choice, no measurement and no event. The agent has to
pick a false one, and the list mixes the defect with real product choices.

Options: say in the format that `decision` includes "do it or not" (recommended, no new value), or allow
`ready` with `worth: later` and list it apart.
