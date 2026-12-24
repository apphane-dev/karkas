---
title: Application patterns
order: 2
part: start
summary: Pick a starting point by what people need to do. Each pattern pairs a starter with a first task and an acceptance check.
---

## Karkas Handbook

**Use it for** a public guide, knowledge base or documentation site.

**Starter.** Astro builds a static page with typed content and a native disclosure control.

**First task.** "Turn these three installation notes into a guide with an index and stable links to each step."

**Check.** Follow a link directly to the second step on a phone with JavaScript off. Use the keyboard to open a note and return to the index.

[Set up Karkas Handbook](/docs/setup/?pattern=handbook)

## Karkas Check-in

**Use it for** a small interactive tool that asks one question at a time.

**Starter.** A Reatom page reads the mode from the URL and reveals a question on demand. The setup link selects a React SPA with local data. You can choose native JSX, server rendering or a [different data source](/docs/stack/).

**First task.** "Let me save an evening reflection on this device and read it again tomorrow."

**Check.** Save a distinct answer, reload and reopen it the next day. Check that the morning prompt stays separate.

[Set up Karkas Check-in](/docs/setup/?pattern=check-in)

## Evaluate a delivery

The setup links select existing starter options. Give your agent the first task separately. To measure how well a skill handles a brief, run a [controlled trial](/docs/evals/) and inspect the resulting changes.
