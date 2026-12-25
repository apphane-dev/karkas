---
description: For developers choosing a stack for a new app.
title: Choose a stack
order: 3
part: start
summary: Decide what the first HTML must contain. Then decide how the page gets fresh data.
---

## Pick a renderer

These are our recommendations for a new app. An existing project keeps its stack.

### Static site

Astro builds pages from typed content per locale. Start here for public content that readers can navigate with scripts off. Follow a direct link to a page and use its navigation without JavaScript.

### Browser application

Reatom holds the model. The page owns its route, forms and filters. An entity owns the data contract. Use React with `reatomComponent` for component views. Use `@reatom/jsx` to bind state to DOM nodes. Test focus and node identity during updates.

### Server rendering

Choose it when the first HTML depends on the request. React renders on Vite, and each request gets a fresh Reatom frame. Restore only public values in the browser before hydration. Deploy the browser assets and connect the host to the renderer. Test two different URLs at once, then interact with the hydrated page.

## Pick a data source

Keep secrets out of browser configuration.

- **Local data** fits an app that has everything it needs in the browser. Say how long saved data must last. Test a reload and a later visit.
- **REST with MSW** fits a service with an HTTP contract. MSW answers during development and in tests. Use the same client for mocked and real requests, check each response and pass the abort signal to `fetch`.
- **Convex** fits a screen that follows database changes. Test the interface with a fake client and the queries in memory. Give each parallel change to server functions its own deployment.

Clear the service address in your test task, so that a run never reaches the real service. Check permissions, live data and failure recovery separately against a development service.

The repository has the full rules for [stacks](https://github.com/apphane-dev/karkas/blob/main/docs/stack.md) and [Reatom code](https://github.com/apphane-dev/karkas/blob/main/docs/reatom.md).

## Reatom Reusables

Before you add a helper, check the project, the installed core API and the [Reatom Reusables catalog](https://reatom.github.io/reusables/). The catalog offers editable TypeScript for common tasks.

- [`withHistory`](https://reatom.github.io/reusables/withHistory/) keeps previous atom values. Decide how many values to retain and whether the app also needs an undo action.
- `withFormUnsavedWarning` warns about unsaved edits. Check when the form becomes dirty and when the browser listener stops.
- `withInstance` replaces a resource as state changes. Check which code disposes of the previous instance and supplies `reatomInstance`.

Read the example, source, tests and API. Check the project's installed `@reatom/core` version. Keep browser listeners out of server rendering. Reuse an existing local copy when it fits.

- **With jsrepo**, use the project's configured registry and follow the [installation guide](https://github.com/reatom/reusables#installation). Review the files and dependencies before accepting changes.
- **Without jsrepo**, open [registry.json](https://github.com/reatom/reusables/blob/main/registry.json) at a specific commit. Find the item by name. Read its files at `files[].relativePath` and follow `registryDependencies` at that same revision. Check package dependencies, preserve license notices and adapt imports.

Record the revision when you copy source. Run the project checks and exercise the real interaction, including cleanup. Copying is optional.
