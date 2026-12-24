---
title: Choose a stack
order: 3
part: start
summary: Decide what the first HTML must contain. Then decide how the page gets fresh data.
---

## Pick a renderer

Use one command in a new directory. Without stack flags you get a React SPA with local data. Add `--brief brief.md` after the stack flags to keep the original request in `specs/brief.md`.

### Static site

```sh
npm create karkas@latest docs-site -- --app astro
```

Astro builds pages from typed content per locale. Start here for public content that readers can navigate with scripts off.

### Browser application

```sh
npm create karkas@latest planner -- --app spa --view react
npm create karkas@latest editor -- --app spa --view jsx
```

Reatom holds the model. The page owns its route, forms and filters. An entity owns the data contract. Use React with `reatomComponent` for component views. Use `@reatom/jsx` to bind state to DOM nodes. Test focus and node identity during updates.

### Server rendering

```sh
npm create karkas@latest portal -- --app ssr --backend rest-msw
```

React renders request-specific HTML on Vite. Each request gets a fresh Reatom frame. The browser restores the selected mode before hydration. Deploy the browser assets and connect the host to the renderer. Test two different URLs at once, then interact with the hydrated page.

## Pick a data source

Use one backend flag for a SPA or SSR project. Set public environment values before starting the server or building the app. Keep secrets out of browser configuration.

- **`--backend none`** uses local values. This is the default.
- **`--backend rest-msw`** uses MSW during development and a bundled sample for an unconfigured production build. Set `VITE_API_ORIGIN` for your service. The sample reads `GET /api/questions.json` and checks the `focus` and `reflect` strings.
- **`--backend convex`** uses a fake browser client and tests the query in memory. Run `mise run backend` for a development deployment. Set `VITE_CONVEX_URL`. Isolate deployments when editing server functions in parallel.

The local tests clear the service URL. Check permissions, live data and failure recovery separately against a development service.

## Reatom Reusables

Before you add a helper, check the project, the installed core API and the [Reatom Reusables catalog](https://reatom.github.io/reusables/). The catalog offers editable TypeScript for common tasks.

- [`withHistory`](https://reatom.github.io/reusables/withHistory/) keeps previous atom values. Decide how many values to retain and whether the app also needs an undo action.
- `withFormUnsavedWarning` warns about unsaved edits. Check when the form becomes dirty and when the browser listener stops.
- `withInstance` replaces a resource as state changes. Check which code disposes of the previous instance and supplies `reatomInstance`.

Read the example, source, tests and API. Check the project's installed `@reatom/core` version. Keep browser listeners out of server rendering. Reuse an existing local copy when it fits.

- **With jsrepo**, use the project's configured registry and follow the [installation guide](https://github.com/reatom/reusables#installation). Review the files and dependencies before accepting changes.
- **Without jsrepo**, open [registry.json](https://github.com/reatom/reusables/blob/main/registry.json) at a specific commit. Find the item by name. Read its files at `files[].relativePath` and follow `registryDependencies` at that same revision. Check package dependencies, preserve license notices and adapt imports.

Record the revision when you copy source. Run the project checks and exercise the real interaction, including cleanup. Copying is optional.

## Compose a slice

The [selector](https://github.com/apphane-dev/karkas/blob/main/packages/create-karkas/src/slices.ts) checks the choices before generation. Every project gets the core workflow and shared web tasks. Applications also add model, renderer, view and backend files. Slices contribute sections to the README, agent instructions and mise configuration. Each ordinary file has one source. Test a new combination in an assembled project.
