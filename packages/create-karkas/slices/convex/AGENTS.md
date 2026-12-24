## Convex

Read the installed Convex documentation and generated project guidance before editing functions.
The backend validates arguments, results and writes. Enforce access to private data there.
Keep subscriptions in the Reatom model through `@reatomized/convex`. Read query data directly.
Use typed function references. Use generated references when codegen is available.

Use an isolated fake client for browser scenarios. Check function behaviour separately with
`convex-test` when adding database operations. A fake cannot prove authorization or persistence.
Use a separate development deployment per concurrent backend change.
