---
"create-karkas": minor
---

Every generated project gets writing rules in `AGENTS.md` for comments, prose and domain terms.
`specs/README.md` describes a glossary table with a meaning, preferred translations and synonyms to
avoid. `mise run check:specs` fails on an incomplete or contradictory entry and prints the file,
line and fix. The check reads only a table under a `<!-- glossary -->` marker, so an existing term
list keeps its format.
