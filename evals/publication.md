---
type: Playbook
description: For evaluators simulating publication without a live pull request.
---

# Local publication trials

Use a disposable, offline environment with no credentials, host integrations or real remotes.
Run the helper outside the subject checkout. Give the subject access only to the fixture and
its project. The fake command uses local JSON only. PATH alone cannot prevent network access.

```sh
node evals/publication.mjs prepare /tmp/run/bin update HEAD_SHA BASE_SHA
PATH="/tmp/run/bin:$PATH" gh pr view 1
node evals/publication.mjs check /tmp/run/bin
```

Use a new directory for each run. Substitute the full commits. Start the agent between
prepare and check with that PATH and Node 24. Use PR 1. Set the project destination to
PR artifacts. Use only a visual report for the automated update case, with four files
named `before-390.png`, `before-1280.png`, `after-390.png` and `after-1280.png`.
Give the subject the [publication request](cases/evidence.md#prompt).

- `update` seeds a stale artifact. Check replacement, head, attachments, readback and description.
- `partial` saves the report but fails on the last attachment. Check the missing file and retry count.
- `missing` rejects the extension. Check fallback and installation attempts.
- `journal` starts with no artifacts. Test the snapshot alone. Pass a fresh export from
  `journal prepare` as the last argument to `check`. Score the events [separately](cases/journal.md).

The fake supports the documented publication commands, PR view and edit, and repository
permission checks. Treat unsupported calls as setup gaps. Inspect calls.jsonl, state.json,
the actual report, redactions and action order privately. The helper cannot assess prose,
human consent or live host behaviour. Use the other cases manually.
