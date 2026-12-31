---
description: For developers choosing a stack for a new app.
title: Choose a stack
order: 3
part: start
summary: Ask for a recommendation based on what the first HTML must contain and how the page gets fresh data. You choose the stack.
---

## Pick a renderer

For an existing app, ask the agent to keep its stack. For a new one, describe what someone should see when they open a link.

- **A public article.** Astro can build the page in advance. Try following links with JavaScript off.
- **An interactive planner.** A browser app with Reatom and React can update the plan as you edit. For direct updates to DOM nodes, the agent can use `@reatom/jsx`. Check that the cursor stays in place as you type.
- **A page that depends on the request.** React can render the first page on the server. Ask the agent to test two simultaneous requests with different data and check that each person sees only their own.

## Pick a data source

If the browser has all the data, tell the agent how long to keep it. For example, should a plan survive closing the tab?

For an HTTP API, the agent can simulate responses with MSW. For live database updates, it can connect the app to Convex. A simulation leaves access rights and persistence unverified. Ask which checks ran against a development service.

See the technical references for [rendering and data access](https://github.com/apphane-dev/karkas/blob/main/docs/stack.md) and [Reatom code](https://github.com/apphane-dev/karkas/blob/main/docs/reatom.md).
