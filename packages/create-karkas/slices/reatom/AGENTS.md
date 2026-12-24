## Where code goes

Imports point down: `app` → `pages` → `widgets` → `entities` → `shared`. Slices of one layer do not
import each other. A slice is imported through its `index.ts`.

- Start in the page. Code that one route uses stays in that route's page, however large.
- `widgets` holds a block that two or more pages use.
- `entities` holds a domain concept: its data, rules, storage and actions. No form or route state.
- `shared` knows nothing about the domain.

## Reatom Reusables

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

## Code rules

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
