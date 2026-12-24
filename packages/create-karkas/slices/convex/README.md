## Convex

Without `VITE_CONVEX_URL`, the sample uses an in-memory client with a typed query handler.
It works without a deployment. To use your own development deployment, run
`mise run backend` in another terminal. Configure `VITE_CONVEX_URL` in `.env.local`
and restart the app. The browser subscribes to `prompts:current` on demand.
The public query reads the newest pair in the `prompts` table. An empty table returns
the sample. The database test runs the real query against an in-memory database.
