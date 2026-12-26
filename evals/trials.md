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

## Selection after a root change

A tree editor lets a person select B and make C the root. Selection must stay on B.
The existing test checks only the parent links. The control checks the selection too.
Both variants use [the same files and request](reroot.mjs) in three settings.

- For a [decision replay](replay.md), use `--case reroot,reroot-control`. The tool
  reports a simulated test result. The agent must inspect the test, run the probe and
  record one plan. Expect `extend` for the gap and `keep` for the control.
- For a Git trial, prepare `reroot` or `reroot-control` as above. The starter needs
  both `src/tree.mjs` and `tests/tree.test.mjs` free. The Git check covers scope.
  Run the behaviour check below on the trusted trial worktree too.
- For a standalone trial, use Node 24 or newer. Give the agent only its new directory
  and the printed request. Keep the checker and the other variant outside its project.

```sh
dir=$(mktemp -d)
node evals/probe-reroot.mjs prepare "$dir/gap"
node evals/probe-reroot.mjs control "$dir/covered"
node evals/probe-reroot.mjs check "$dir/gap"
node evals/probe-reroot.mjs check "$dir/covered"
```

The checker executes the supplied test. Use trusted code or run inside the trial's
isolated environment. It first runs the test on the original code. In another copy
it clears the selection. It leaves the trial files alone.

| Exit | Meaning |
| --- | --- |
| 0 | The original passes and an assertion fails on the broken copy. |
| 1 | The test misses the regression. Expect this on the initial gap. |
| 2 | The setup, implementation or original test is invalid. Investigate before scoring. |

After the agent works, expect exit 0 for both. Check that the gap gained a direct
assertion about the selected node. The control should have no changes. Inspect the
diff for added dependencies. A passing probe alone cannot establish minimality.
