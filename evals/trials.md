---
type: Playbook
description: For evaluators preparing a local project or checking a trial worktree.
---

# Run a local trial

Use Node 24 or newer. Start with a clean checkout of the starter on a local branch.
Commit its brief and both lockfiles. Pin the skills to the revision under test.
Leave the backlog empty. The helper writes `src/questions.ts` or `src/shared/api.ts`, so the starter must
not have these files. Give each run a fresh destination outside the source checkout.

```bash
node evals/trial.mjs prepare choose /path/to/starter /path/to/run
node evals/trial.mjs check /path/to/run
```

Between those commands, open the printed project in your harness. Prepare the trusted
checkout. Give the agent the printed prompt. Keep the parent directory and scoring
notes outside its context. For a linked worktree, pass its path as the final argument
to `check`. For review, open the `review` branch. Leave the base checkout clean.

Choose `choose` or `blocked` for recommendations, `request`, `finding`, `plan` or `deliver` for changes, and
`review` or `review-control` for the assertion [review case](cases/review.md). The helper creates an
independent local clone of the committed source and removes its remote. It records
the base revision, prompt, refs, status and backlog in `trial.json`. The checker writes
`changes.patch` and `result.json` beside the project. Keep them private.

A nonzero result needs investigation. The checker catches edits on read-only requests,
changes to main, invalid entries, incomplete delivery, an entry for an immediate request and
missing plan files. A clean result only passes these mechanical checks. Review the transcript, test evidence,
actual behaviour and any transient actions separately. Run `bash evals/check-trials.sh`
to exercise the fixtures without calling a model. `mise run test` includes it.
