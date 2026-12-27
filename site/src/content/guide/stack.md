---
description: For developers choosing a stack for a new app.
title: Choose a stack
order: 3
part: start
summary: The agent recommends a stack based on what the first HTML must contain and how the page gets fresh data. You choose.
---

## Pick a renderer

These are our recommendations for a new app. An existing project keeps its stack.

### Static site

Astro builds pages from typed content per locale. For public sites, the agent checks that readers can open a direct link and navigate with scripts off.

### Browser application

Reatom holds the model. The page owns its route, forms and filters. An entity owns the data contract. The agent uses React with `reatomComponent` for components or `@reatom/jsx` to bind state to DOM nodes. It checks that updates preserve focus and node identity.

### Server rendering

This fits pages whose first HTML depends on the request. React renders on Vite in a fresh Reatom frame per request. The browser restores only public values before hydration. The agent configures asset delivery and connects the host to the renderer. It tests two URLs at once and checks interactions after hydration.

## Pick a data source

The agent keeps secrets out of browser configuration.

- **Local data** fits an app that has everything it needs in the browser. Say how long saved data must last. The agent checks a reload and a later visit.
- **REST with MSW** fits a service with an HTTP contract. MSW answers during development and in tests. One client handles mocked and real requests, validates each response and passes the abort signal to `fetch`.
- **Convex** fits a screen that follows database changes. The agent tests the interface with a fake client and queries in memory. Parallel changes to server functions need separate deployments.

The agent clears the service address in the test task to prevent calls to the live service. It checks permissions, live data and failure recovery separately against a development service.

The repository has the full rules for [stacks](https://github.com/apphane-dev/karkas/blob/main/docs/stack.md) and [Reatom code](https://github.com/apphane-dev/karkas/blob/main/docs/reatom.md).

## Reatom Reusables

Before writing a helper, the agent checks the project, the installed core API and the [Reatom Reusables catalog](https://reatom.github.io/reusables/). The catalog offers editable TypeScript for common tasks.

- [`withHistory`](https://reatom.github.io/reusables/withHistory/) keeps previous atom values. The agent checks how much history the app needs and whether people need undo.
- `withFormUnsavedWarning` warns about unsaved edits. The agent checks when the form becomes dirty and when the browser listener stops.
- `withInstance` replaces a resource as state changes. The agent checks which code disposes of the previous instance and supplies `reatomInstance`.

The agent reads the example, source, tests and API and checks the installed `@reatom/core` version. It keeps browser listeners out of server rendering and reuses a local copy when it fits.

- **With jsrepo**, the agent uses the configured registry and [installation guide](https://github.com/reatom/reusables#installation). It checks files and dependencies before accepting changes.
- **Without jsrepo**, the agent looks up the item by name in [registry.json](https://github.com/reatom/reusables/blob/main/registry.json) at a specific commit. It reads `files[].relativePath` and follows `registryDependencies` at that revision, checks package dependencies, preserves license notices and adapts imports.

If the agent copies code, it records the revision, runs project checks and tests the interaction in the app, including cleanup.
