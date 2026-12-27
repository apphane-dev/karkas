---
type: Reference
description: For project owners choosing how to render pages and manage state.
---

# Choose a stack

## Overview

Which stack we recommend for a web app, and the rules for each choice. Astro, a Reatom app in the browser
or server-rendered React cover the cases below. An existing project keeps its own stack.

## Read source first

| File | Why read it |
| --- | --- |
| [Reatom](reatom.md) | Code rules, views and traps for apps that use Reatom |
| [`.oxlintrc.json`](../skills/onboard-project/references/project/.oxlintrc.json) | The lint rules that stop circular imports and React state hooks |
| [`AGENTS.md`](../skills/onboard-project/references/project/AGENTS.md) | Rules that apply to every stack |

## Choose how pages render

Start with the first visit. What can the build know? What depends on the request?
What must change while the page is open?

| First visit | Choose | What to check |
| --- | --- | --- |
| A reader follows a link to a public page | Static pages with Astro | Read the built page and use its navigation with scripts off. |
| A person opens an interactive tool | A single-page app with Reatom and React | Open a direct link. Use a component from the keyboard. |
| A tool binds state directly to DOM nodes | A single-page app with `@reatom/jsx` | Change a value while editing. Check focus and node identity. |
| The first HTML depends on the request | Server rendering with Reatom and React | Request two URLs together. Check each response and interact after hydration. |

Test every supported locale, whatever you choose.

### Static pages

- Give each public page a stable URL. Render the content and navigation as HTML at build time.
  Check the main path with JavaScript off before you add client behaviour.
- Keep shared facts in one data module. Give each locale the same typed content shape. Page templates
  own markup and metadata.
- Use native controls and CSS tokens. Add a client island only for an interaction that needs one.
- Check keyboard focus, headings, links and both narrow and wide layouts.
- Process private forms in a separate endpoint, because a static build cannot handle a POST. Support a
  normal submission before you add script feedback.

### Single-page apps

- The route chooses the page from the URL. Keep navigation side effects out of the model.
- Test a direct link, a reload and the browser history for each new route.
- Configure the host to serve the app entry on client routes and to leave API requests alone.

### Server rendering

- Create one Reatom frame per request, so that two requests never share state. Parse the route input once.
- Render the page in that frame. Restore only the public initial values in the browser, before hydration.
- Never put credentials or private records into the HTML. Escape serialized data for its place in the HTML.
- Keep browser storage and live subscriptions on the client.
- Check concurrent requests with different inputs, the first HTML without scripts and the first
  interaction after hydration.

## Choose a data source

| Choose | When |
| --- | --- |
| Local data | The browser has all the data it needs. |
| REST with MSW | A service exposes an HTTP contract. |
| Convex | The screen subscribes to database changes. |

Clear the address of the real service in the test task, so that a run never reaches it. Check access rules and live
integration against a development service.

### Local data

Add persistence only when the product needs it. Specify the lifetime. Test a reload and a later visit.

### REST with MSW

- The entity owns its endpoint, response parser, fixtures and matching request handlers. Filters and form
  state stay in the page.
- Read with a Reatom async computed and write with a named action. Pass its abort signal to `fetch`, so
  that a replaced request stops. The skill `reatom-async` shows how.
- Validate the response where it enters the client. Tell loading, empty results and failures apart.
- Start MSW before the first mocked request. Use the same client and HTTP contract for fixtures and real
  requests. Test errors at the HTTP boundary. Keep mocks out of production.

### Convex

- Read the installed Convex documentation and the guidance that Convex generates in the project before you edit functions.
- The backend validates arguments, results and writes, and enforces access to private data.
- Keep subscriptions in the Reatom model through `@reatomized/convex`. Read query data directly. Use typed function references,
  generated ones when code generation is available.
- Use an isolated fake client for browser scenarios and `convex-test` for database operations. A fake
  cannot prove authorization or persistence.
- Use a separate development deployment for each concurrent backend change.

## Release npm packages

For a project that publishes a package, recommend [Changesets](https://changesets.dev/)
unless the project has its own release process. An app that only deploys to a host can skip this.

- The author records the affected packages, the type of version bump and what users need to
  know in the same pull request as the change. Changesets combines the notes and updates
  internal dependency ranges in a release pull request.
- In a Nub monorepo, generate `pnpm-workspace.yaml` from the root `package.json` workspaces
  during `mise deps`. Keep one lockfile. Check that `nub ci` and `nub exec changeset status`
  both see the intended packages. Test a change to any shared files the build includes.
- Give CI a [trusted publisher](https://docs.npmjs.com/trusted-publishers/) with permission
  to stage only. After the release pull request merges, CI tests and stages each package with
  `npm stage publish`. For a custom build, pass the tested archive to the command.
  A maintainer [approves publication](https://docs.npmjs.com/staged-publishing/) with two-factor
  authentication. Tag the tested commit after confirming the published version and digest.

## Edge cases

- **Two worktrees run the app at once.** Derive the starting port from the path of the worktree. The browser
  then finds the same local data after a restart. Take the next free port if it is busy. A port that a person asked for is
  exact, so a busy one stops the start. Stop only the server you started.
- **Nub refuses to add `@reatom/react`.** The name resembles another package. Compare it with the Reatom
  documentation, then pass `--allow-similar-name`.
- **The server keeps Node alive after it closes.** Reatom's default cross-tab adapter opens a
  `BroadcastChannel`. With Vite, define `globalThis.BroadcastChannel` as `undefined` for the SSR environment.
