# Specs

What Karkas is and what we agreed about it. Read this before a change to the product, and update it
in the same change. A request starts without a spec: see
[why](../docs/workflow.md#this-is-not-spec-driven-development).

| Document | Owns |
| --- | --- |
| [`product.md`](product.md) | who Karkas is for, what it consists of, the glossary, what it is not |
| [`backlog/`](backlog/README.md) | deferred work |
| [`docs/`](../docs/README.md) | how this repository and the generated stack work |

A plan goes in `changes/<slug>.md` and a costly decision in `decisions/<slug>.md`. Create either only
when there is something to say. The [spec map we ship](../packages/create-karkas/slices/core/specs/README.md)
owns the format of documents, scenarios and the glossary. `mise run check:specs` checks it.
