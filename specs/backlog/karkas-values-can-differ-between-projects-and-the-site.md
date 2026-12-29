---
worth: later
next: probe
added: 2026-12-29
---

# Karkas values can differ between project instructions and the site

The [project template](../../skills/onboard-project/references/project/AGENTS.md#karkas-values)
gives agents a short instruction for each value. The [English](../../site/src/content/guide/values.md)
and [Russian](../../site/src/content/ru/guide/values.md) guides explain the values to people.
A contributor can rename a value in the template and leave the site unchanged.

An automated check can wait because the names and order match. To test the gap, rename one value
in a local copy of the template and run `mise run //site:test`. If it passes, try comparing
the bold names in the template with the English headings in order. The check should name
the mismatch and allow the explanations to differ. Reviewers can check that both languages
convey the same meaning as the instructions.
