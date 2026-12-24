# Reatom

## Overview

How to write models, extensions and event handlers in the application slices. The
[code rules](../packages/create-karkas/slices/reatom/AGENTS.md) that generated projects get come first. This guide
adds the choice of an extension and the traps around lifecycle hooks.

## Read source first

| File | Why read it |
| --- | --- |
| [`practice/model.ts`](../packages/create-karkas/slices/app/src/pages/practice/model.ts) | Named atoms, actions and computed values, and one frame per page |
| [`rest-msw` entity](../packages/create-karkas/slices/rest-msw/src/entities/prompts/index.ts) | An async read with `withAsyncData` that passes the abort signal to `fetch` |
| [React page](../packages/create-karkas/slices/react/src/pages/practice/index.tsx) | A view that reads the model and wraps its handler |
| [`withConnectHook`](https://github.com/reatom/reatom/blob/v1001/packages/core/src/extensions/withConnectHook.ts) and [`withChangeHook`](https://github.com/reatom/reatom/blob/v1001/packages/core/src/extensions/withChangeHook.ts) | When hooks run. The npm package ships only compiled code |

## Rules

### Models and views

- Name every atom, action, computed value, effect, form and component, also those that an extension creates.
- Read an atom directly where you use it. Take a snapshot only when several reads in one action must agree.
- In React, write `wrap(() => ...)` inline in JSX. Extract a handler when several places use it.
- A text field is the exception. Follow the [text field rule](../packages/create-karkas/slices/react/AGENTS.md#react-view).
- Create a form that belongs to one route in the loader of that route. Preferences that outlive the route belong in `shared`.
- Use route loaders for data. Put side effects of a route in an extension of `route.match`.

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
