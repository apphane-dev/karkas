---
type: Reference
description: For contributors locating the document that owns a product decision.
---

# Specs

What Karkas is and what we agreed about it. Read this before a change to the product, and update it
in the same change. A request starts without a spec: see
[why](../docs/workflow.md#this-is-not-spec-driven-development).

| Document | Owns |
| --- | --- |
| [`product.md`](product.md) | who Karkas is for, what it consists of, the glossary, what it is not |
| [`backlog/`](backlog/README.md) | deferred work |
| [`docs/`](../docs/README.md) | how this repository works, and our opinions on stacks |

A plan goes in `changes/<slug>.md`. See [how we record decisions](decisions/decision-records.md)
for when to explain a rule in place and when to use the
[decision format](../skills/onboard-project/references/project/specs/README.md#decision-records).
Create either file only when there is something to say. The
[spec map we ship](../skills/onboard-project/references/project/specs/README.md) owns the format of
documents, scenarios and the glossary. `mise run check:specs` checks links and structure.
