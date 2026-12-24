---
type: Playbook
description: For maintainers comparing startup and skill costs for a pull request.
---

# Measure context

Run `mise run context BASE HEAD` from the factory root with the same installed dependencies
for both commits. Use the merge base with the PR target. The command reads Git objects.
It ignores local edits. No checkout, model or account is required.

`mise run verify` saves `context.md` beside `report.json`. It compares HEAD with the merge base
of `origin/main`. For a stack or an offline clone, set `KARKAS_BASE` to the target ref or commit.
Include the comparison in the verification artifact. Under Evidence link it, give both SHAs
and summarize the startup and invocation deltas. Repeat for a new head.

## Static profile

[The command](context.mjs) counts each input separately with the pinned development tokenizer.
It models a fresh project with all process skills. A catalogue row looks like
`- accept-app: (file: /project/.agents/skills/accept-app/SKILL.md)` plus a newline.
The fixed path removes worktree name variance. Add the shipped AGENTS.md and one fixed
task. A harness can also send descriptions, wrappers, tool definitions and personal rules.
The estimate cannot tell you their cost or predict cache hits.

A full entry costs extra when invoked. KARKAS.md and the Markdown references have separate
counts. Add only the files a task reads. A smaller entry can still cost more for a particular
task. The onboarding template tree contains project files, outside the reference counts.
Root AGENTS.md describes a separate factory checkout.

## Optional first request sample

With authorization, use an app server that reports per-request usage. Keep the executable,
model, reasoning effort, tier, user configuration, permissions and path fixed. In a disposable
Git root write the shipped AGENTS.md and KARKAS.md and the twelve entry files under
`.agents/skills/` from one commit. Repeat at the same path for the other commit.

1. Start a fresh server and ephemeral read-only thread for each run. Confirm the resolved
   model, project instructions and enabled skill list. Send the task literal from the command.
2. Take the first positive `thread/tokenUsage/updated` for that turn. Record only
   `tokenUsage.last.inputTokens` and `cachedInputTokens`. Require a completed response,
   no tools or rerouting and one request (last equals total). Discard failed setups.
3. For each commit report at least three starts, n, arithmetic mean, range and cached counts.
   Identify the harness and profile. These inputs include background instructions and tools.
   Subtracting a static estimate does not isolate a measured harness cost.

If only turn totals are available, report estimates and the gap. Keep local paths, private
prompts, transcripts and account data out of the report.
