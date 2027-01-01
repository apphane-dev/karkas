---
worth: later
next: decision
added: 2026-12-24
---

# The guide does not say how to adopt Karkas in a monorepo

The adoption guide and `onboard-project` speak of the app and the project root. In a monorepo a
reader has to work out alone:

- whether `specs/`, the backlog and `AGENTS.md` belong at the root or in each app;
- that with `skills.auto_sync`, `mise install` in a child config root links the skills there too, which a
  `[deps.skills]` entry at the root avoids;
- how to state different checks for different folders.

This repository keeps one set at the root and a [table of checks per folder](../../.config/agents/project.md#checks).

Options: add a short section to the guide with that layout (recommended), or first try it in a monorepo with
several apps.
