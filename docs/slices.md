# Choose the project slices

Start with the first visit. What can the build know? What depends on the request?
What must change while the page is open?

| First visit | Options | What to check |
| --- | --- | --- |
| A reader follows a link to a public page | `--app astro` | Read the built page and use its navigation with scripts off. |
| A person opens an interactive tool | `--app spa --view react` | Open a direct link. Use a React component from the keyboard. |
| A tool binds state directly to DOM nodes | `--app spa --view jsx` | Change a value while editing. Check focus and node identity. |
| The first HTML depends on the request | `--app ssr` | Request two URLs together. Check each response and interact after hydration. |

The static site uses typed content per locale and native controls. It has no application client.
The SPA and SSR projects use Reatom. A page owns its route, forms and filters. An entity owns
the data contract. React renders the model through `reatomComponent`. Native `@reatom/jsx`
binds the model to browser nodes and requires a DOM.

For a Reatom helper, check local code, the installed core API and
[Reatom Reusables](https://reatom.github.io/reusables/). The
[Reatom project rules](../packages/create-karkas/slices/reatom/AGENTS.md#reatom-reusables)
cover source selection, dependencies and cleanup.

SSR uses React on Vite. Each request gets a fresh Reatom frame. The sample renders a heading
from a validated URL parameter and sends the selected mode to the browser. The browser restores
the mode before hydration and reads the question on demand. The build produces a renderer and
browser assets. The deployment host must call the renderer for page requests.

## Choose a data source for SPA or SSR

| Option | Use it when | What runs locally |
| --- | --- | --- |
| `--backend none` | The browser has all the data it needs. | The sample reads local values. |
| `--backend rest-msw` | A service exposes an HTTP contract. | MSW handles development requests. The production build can read a bundled sample. |
| `--backend convex` | The screen subscribes to database changes. | A fake client serves the browser. A separate test runs the query against an in-memory database. |

For REST, set `VITE_API_ORIGIN` to an API origin. The sample expects `GET /api/questions.json`
to return strings named `focus` and `reflect`. The client checks the response and passes the
request's abort signal to fetch. Supply the service separately.

For Convex, run `mise run backend` to set up a development deployment. Set `VITE_CONVEX_URL`
to its URL. The query validates its result and returns only the two public fields.
Use a separate development deployment for each concurrent change to server functions.

Set these public values before starting the app or building it. The test task clears the
selected service URL for a repeatable local run. Test access rules and live integration
against a development service before relying on them.

## Check an assembled project

Follow the [setup steps](onboarding.md). Every stack checks specs, backlog dependencies,
formatting, imports, types, the build and tests. The tests run Chromium against the
production build.
Run `mise run verify` to capture the command output and Git state alongside browser evidence.

## How composition works

[The selector](../packages/create-karkas/src/slices.ts) checks the choices before the
initializer touches the destination. [The generator](../packages/create-karkas/src/scaffold.ts)
combines the selected [slices](../packages/create-karkas/slices) in order.

- `core` supplies the agent process, skills, specs, backlog and worktree actions.
- `web` supplies project tasks, package metadata, browser tests and CI.
- `astro` supplies a static page. For applications, `reatom` supplies model rules and skills,
  and `app` supplies the shared page model. The rendering mode, view and data source each
  supply their own files.
- With no stack options, a project gets `spa`, `react` and `none`.

Each slice can contribute sections to the root `AGENTS.md`, `README.md` and `mise.toml`.
Its `dependencies.json` contributes packages to the project manifest. Each ordinary file
has one owner. Two slices that write the same file cause generation to fail.

When adding a slice, extend the allowed combinations, supply the project rules and include
a scenario that exercises the result. Run CI on the assembled project. Imports in a partial
slice can resolve to files from another slice.
