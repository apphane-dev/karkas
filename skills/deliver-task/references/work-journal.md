---
type: Playbook
description: For agents recording a request, a task change or a merge decision.
---

# Work journal

Before recording text, apply the [privacy checks](evidence.md#original-prompt-and-transcript).
Never publish the journal.

Each worktree has one append-only journal in `.var/deliver-task/`. It holds the request, the messages that
changed the task, who started the thread and what a person decided about the merge. Write only with the journal task,
which adds the time. If `journal` names this task, run `mise run journal --help` for examples.
Otherwise run it by path as described under [Commands](#commands).

| When | What to do |
| --- | --- |
| The work starts | `start` with the origin and the request |
| A message changes the task | `change` with that message |
| A person decides about the merge | `decision`, then `prepare` for the current PR head and publish if enabled before anyone merges |
| Before every push | `prepare` a snapshot for the commit that you push |
| After the push, when the pull request is open | If enabled, update the snapshot in place |

Record nothing else. Status, pushes, CI, reviews and tool output stay out.

**Origin.** Decide from the launch record of your harness and the brief. A task in a person's words does
not show that they asked for a thread. A missing request does not show the agent's own initiative. Never
guess. Later messages, retries and CI events do not change the origin.

**Decision.** Count only a person's clear words about this pull request, in their own message or quoted by
the agent that passes them on. A reviewer's APPROVE, green CI, a recommended order, a request to fix or
rebase, and silence are not decisions. A decision with a condition counts once the condition is met.

**Snapshot.** Publish only if **Verification** in `KARKAS.md` says "Journal snapshot: publish".
Check before each upload or update. Otherwise keep the snapshot local and omit the summary and link,
even when the project publishes the original prompt or transcript.

When enabled, publish a separate artifact. In the evidence section, say who started the work and what
a person decided about the merge. Link the artifact there. If artifacts are unavailable, give only
the summary and the reason. Never put the JSON in the description. The snapshot gives no permission
to merge and does not say whether the merge happened.

The journal task supplies Node and needs Git to ignore `.var/`.

## Commands

Run these commands from the worktree root. If `journal` is missing or names another task, replace
`mise run journal` everywhere, including in the publication examples, with
`mise run ./.agents/skills/deliver-task/scripts/pr-journal.mjs`. Use the actual skill directory.

```sh
mise run journal --help
mise run journal start ORIGIN SOURCE < request.txt
mise run journal change ID SOURCE < change.txt
mise run journal decision ID merge HEAD_SHA 2026-12-24
mise run journal decision ID unknown
```

Save each export only after its command succeeds. On failure, stop before publishing. A saved file
can belong to another head or omit a later decision.

```sh
dir=.var/deliver-task
tmp=$(mktemp "$dir/current.XXXXXX") &&
  mise run journal prepare HEAD_SHA PERMISSION > "$tmp" &&
  test -s "$tmp" &&
  mv "$tmp" "$dir/current.json"
```

```sh
dir=.var/deliver-task
tmp=$(mktemp "$dir/prompt.XXXXXX") &&
  mise run journal prompt > "$tmp" &&
  test -s "$tmp" &&
  mv "$tmp" "$dir/original-prompt.md"
```

ID is a name that you choose once for each event. A retry with the same ID and content adds nothing and
keeps the first line. If another command holds the journal lock, retry when it finishes. If a
command stopped early, check that no command is running before you remove the lock directory
`journal.jsonl.lock` beside the journal. Discard any unfinished `next` file inside it first. The same ID with other content is an error.

## Events

There are three. The script refuses any other event, a missing field and an unknown field, also when it
reads the journal.

| Event | Fields | Records |
| --- | --- | --- |
| `start` | `origin`, `source`, `text` | The launch and its request. The first line, and the only one of its kind |
| `change` | `source`, `text` | A later message that changes the scope or the requirements, a decision on a detail of the task included |
| `decision` | `value`, `head`, `date` | What a person decided about the merge. `value: unknown` has no `head` and no `date` |

Each line also has `event`, `id` and `recordedAt`. The script sets `recordedAt` to the time of writing in
UTC. The `date` of a decision is the day when the person decided, which can be earlier.

## Values

| Name | Values |
| --- | --- |
| ORIGIN | `person`. `agent-on-request`: the person asked to start a thread or to delegate, for this task or as a standing instruction. `agent-own-initiative`: the agent said that it was its own decision. `agent-unknown-reason`. `automation`, such as a schedule or a CI event. `unknown` |
| SOURCE | `person`: the person's own words. `quote`: their words, quoted in an agent's brief. `brief`: an agent wrote the text and quotes nothing |
| Decision | `merge`, `hold` or `decline`, with the full SHA of the head it is for and a date as `YYYY-MM-DD` or `unknown`. `unknown` alone: a person decided, but you do not have clear words |
| PERMISSION | `granted`: a person allowed merges in general. `none`. `unknown`: you cannot tell. It is never a decision about this pull request |

## Snapshot

`prepare` prints what is true for the given head, and nothing else from the journal.

```json
{
  "startedBy": "agent-on-request",
  "mergeDecision": "pending",
  "standingMergePermission": "none"
}
```

`decidedHead` and `decidedOn` are there only with `merge`, `hold` or `decline`. The last decision counts.
Without one, `mergeDecision` is `pending`. A `merge` for another commit is `pending` too. If the person's
words cover the new head, record a new decision for it. A `hold` or a `decline` stays until the person
changes it.

## When something is missing

- **You hear a decision, but another agent has the journal.** Pass it the person's words, the full SHA and
  the day. Do not pass your thread.
- **`.var/` was deleted.** Record the events again from your own messages.
- **The journal is missing, or Git does not ignore `.var/`.** Do not invent events or overwrite a valid
  snapshot. If the project enabled publication of the snapshot, write the summary by hand. Say what
  is missing and whether a published decision still applies.
