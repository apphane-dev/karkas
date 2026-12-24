---
type: Reference
description: For developers designing or reviewing reactive state and views.
---

# Reatom

## Overview

How to write models, views, extensions and event handlers in an app that uses Reatom. The code rules come
first. The rest covers the choice of an extension and the traps around views and lifecycle hooks.

## Read source first

| Source | Why read it |
| --- | --- |
| Skills `reatom`, `reatom-async`, `reatom-jsx` and `reatom-review` from [`reatom/reatom`](https://github.com/reatom/reatom/tree/v1001/skills) | The API. Use the ref of the installed major version, such as `v1001` |
| [`withConnectHook`](https://github.com/reatom/reatom/blob/v1001/packages/core/src/extensions/withConnectHook.ts) and [`withChangeHook`](https://github.com/reatom/reatom/blob/v1001/packages/core/src/extensions/withChangeHook.ts) | When hooks run. The npm package ships only compiled code |
| [`.oxlintrc.json`](../skills/onboard-project/references/project/.oxlintrc.json) | The rule that rejects React state hooks |

## Rules

### Where code goes

Imports point down: `app` → `pages` → `widgets` → `entities` → `shared`. Slices of one layer do not
import each other. A slice is imported through its `index.ts`.

- Start in the page. Code that one route uses stays in that route's page, however large.
- `widgets` holds a block that two or more pages use.
- `entities` holds a domain concept: its data, rules, storage and actions. No form or route state.
- `shared` knows nothing about the domain.

### Code

**One owner for each fact.** A condition, limit, name or derived value is stated once, by the part
it describes. Before you write one, look for the file that states it now. Derive with `computed`
instead of storing a copy.

**Actions say what they do.** The caller picks the intent by calling a named action or passing an
argument. An action reads state to carry out that intent, never to guess it. Toggle and undo are
fine: state defines them.

**Routes own the address.** Only route modules read or change the URL. Models return outcomes, and
the route or component that called decides where to go.

**No invalid combinations.** Types and props accept only what the domain has. Use a tagged union in
place of flags that depend on each other. Parse data from outside, such as storage, files and
the URL, once, at the boundary.

**Effects are a last resort.** Respond to input in its handler. Derive state with `computed`. An
effect, subscription or observer needs a requirement that neither covers, an owner and an end.

**Stable reactive objects.** Create atoms and actions in modules, factories or component setup,
never inside a `computed` or a render.

**Need before machinery.** Before you add a helper, wrapper, option or dependency, name the
requirement and why the library or the present code does not meet it. "More robust" is not a
requirement. Read the library's API before you replace a part of it.

### Reatom Reusables

Before writing or reviewing a Reatom helper, check the project, the installed
`@reatom/core` API and [Reatom Reusables](https://reatom.github.io/reusables/).
Search by behaviour. For example, `withHistory` keeps previous values,
`withFormUnsavedWarning` warns before a tab closes and `withInstance` manages a resource.

Read the source, example, tests and API. Check the installed core version, browser
requirements and cleanup. Use the simplest solution that meets the scenario.
The catalog supplies editable TypeScript. Check for an existing local copy first.

- With jsrepo, follow the project's registry configuration. Review the files and
  dependencies it adds. Preserve local edits.
- Without jsrepo, read the [registry](https://github.com/reatom/reusables/blob/main/registry.json)
  at one commit. Follow each item's `files[].relativePath` and `registryDependencies`
  at that commit. For example, `withInstance` also needs `reatomInstance`. Check package
  dependencies, preserve license notices and adapt imports to the project.

Record the source revision when copying code. Test the actual interaction and cleanup
in the target runtime. If the catalog is unavailable, check the source repository.
Report any lookup you could not complete.

### Models and views

- Name every atom, action, computed value, effect, form and component, also those that an extension creates.
- Create a fresh frame for each independent app or test. Carry it across asynchronous work with
  `await wrap(promise)` and wrap external callbacks.
- Read an atom directly where you use it. Take a snapshot only when several reads in one action must agree.
- The view reads the model through its public exports.
- Create a form that belongs to one route in the loader of that route. Preferences that outlive the route belong in `shared`.
- Use route loaders for data. Put side effects of a route in an extension of `route.match`.

### React views

- Render through `reatomComponent` inside the page's `reatomContext.Provider`.
- Use Reatom for state and actions. The lint rule rejects imports of `useState`, `useEffect`, eight other
  React hooks and `memo`.
- Write `wrap(() => ...)` inline in JSX. Extract a handler when several places use it.
- Keep UI libraries replaceable. Choose components for their interaction and accessibility.

A text field needs more than `wrap`. When an input event ends, React puts the last rendered value back in a
controlled field. The atom must notify inside the event: use `bindField` for form fields, and
`useAtom` or `useWrap` for other atoms. With only `wrap((value) => query.set(value))` the caret
jumps to the end, composed input such as Japanese is duplicated, and tests can lose letters.
Test it: type letters into the middle of a text and check the whole value.

### Native DOM views

- With `@reatom/jsx`, a component runs once. Bind atoms or functions in props and children.
- Event handlers on `on:*` already carry the frame.
- Keep node identity when you edit a list. Return cleanup from refs and unmount the root before you replace it.
- When the compiler injects `h` and `hf`, reserve both names.

### Extensions

- Put an extension next to the atom it changes.
- Order extensions so that parsing comes before persistence, and persistence before side effects.
- Export the domain helpers of an extension and keep its internals private.
- Keep mutable state inside the connection or the run. A closure of the extension factory is shared between contexts.
- Cleanup may run twice or late. Before it resets shared state, check that the state is still its own.

## Choose an extension

| Need | Extension |
| --- | --- |
| Normalize input before a write | `withParams` |
| Persist state | `withLocalStorage`, `withSessionStorage` |
| React to a new value | `withChangeHook` |
| React to a call of an action | `withCallHook` |
| Hold a resource while someone subscribes | `withConnectHook`, `withDisconnectHook` |
| Pending, error and data of async work | `withAsync`, `withAsyncData` |
| Cancel or replace a running call | `withAbort` |
| Keep state in the URL | `withSearchParams` |
| Behaviour that several atoms share | your own `Ext<T>` |

## Run a side effect while an atom is connected

1. In `withConnectHook`, keep the `dispose` function of the current value in a local variable.
2. Sync once from the current value. Do not subscribe to the atom inside its own hook, for example with
   `effect(() => target())`.
3. Follow later values with `addChangeHook(target, sync)`.
4. In the cleanup, call the returned `unhook` and then `dispose`. Without `unhook` the hook stays forever.

Check rapid changes, the order of cleanup and two contexts at once. `clearStack` in a test can hide an overlap of
contexts that happens in production.

## Edge cases

- `withChangeHook` does not tell you when an atom connects or disconnects.
- URL and storage extensions can change the history or other tabs.
