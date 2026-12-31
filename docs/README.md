---
type: Reference
description: For contributors deciding where to document a change to Karkas.
---

# Where to write

## Overview

Give each rule one home. Link to it when another reader needs the details.

## Read source first

| Reader and question | Source |
| --- | --- |
| A project owner wants to try Karkas | [Repository introduction](../README.md) and [setup page](../site/src/content/guide/setup.md) |
| A person directing agents needs to make a choice or check a result | [English guide](../site/src/content/guide/) and [Russian guide](../site/src/content/ru/guide/) |
| An agent needs to perform a task | [Process skills](../skills/) and the [rules a project installs](../skills/onboard-project/references/project/AGENTS.md) |
| A contributor needs the scope, terms or reasons for a product decision | [Spec map](../specs/README.md) |
| A contributor needs to run checks or change a skill | [Tooling](tooling.md) and [skill maintenance](workflow.md) |
| A team needs to know what to install in advance | [Dependencies](dependencies.md) |
| A developer needs implementation details for a new app | [Stacks](stack.md) and [Reatom](reatom.md) |

## Rules

Keep the README short. In the guide, show what the reader chooses, what to ask and
what to expect. Link to the skill for the procedure. Keep a reason next to the rule
it explains. Follow the [writing rules](../skills/onboard-project/references/project/AGENTS.md#writing)
for claims about agents. Show readers where to check the result. See [how to record decisions](../specs/decisions/decision-records.md).

Write contributor documents in English. Start with the problem and scope. Link the
sources, state the rules and give the steps for common changes. Include edge cases
only where they affect the work. Prefer exact paths to excerpts.

### Document scope

Start each Markdown file in `docs/` with YAML front matter. Use these fields only.

| Field | What to write |
| --- | --- |
| `type` | `Reference` for facts or `Playbook` for a procedure |
| `description` | A sentence naming the reader and the questions the document answers |
| `criteria` (optional) | A list of local rules for deciding what to include or omit |

Use `criteria` when two authors could reasonably choose different details. For example,
the [dependency reference](dependencies.md) distinguishes ordinary access from permissions
that a team must arrange. Keep links to sources in the text where readers need them.

`mise run test` checks the fields and rejects blank descriptions, empty lists and blank
entries. Reviewers apply the [writing rules](../skills/onboard-project/references/project/AGENTS.md#writing)
to the content.

## Workflows

- For a rule change, edit its source. Check the passages that link to it with
  [linked documents](tooling.md#linked-documents). Update examples if the outcome changes.
- For a file people copy, use one source in both languages when its contents are the same.
  The site imports the [install settings](../site/src/content/install.toml) and the
  [PR template](../skills/onboard-project/references/pull-request-template.md) at build time.
- For research on related projects, record the source and how to repeat the check in
  [Sources to revisit](sources.md).
