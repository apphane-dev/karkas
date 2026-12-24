# Work journal

The journal is `.var/deliver-task/journal.jsonl` in the worktree, one JSON object per line. The task
`mise run journal` appends lines and never changes one. It supplies Node and needs Git to ignore
`.var/`. When to record is under "Work journal" in `deliver-task`.

## Commands

Run `mise run journal --help` in the worktree for examples. Pass text on standard input.

```sh
mise run journal start ORIGIN SOURCE < request.txt
mise run journal change ID SOURCE < change.txt
mise run journal decision ID merge HEAD_SHA 2026-12-24
mise run journal decision ID unknown
mise run journal prepare HEAD_SHA PERMISSION > .var/deliver-task/current.json
mise run journal prompt > .var/deliver-task/original-prompt.md
```

If the project has no journal task or uses that name for something else, run the installed file
with mise. Replace `mise run journal` with `mise run ./SKILL/scripts/pr-journal.mjs`, where
`SKILL` is the path to `deliver-task` from the project root, usually `.agents/skills/deliver-task`.

ID is a name that you choose once for each event. A retry with the same ID and content adds nothing and
keeps the first line. If another command holds the journal lock, retry when it finishes. If a
command stopped early, check that no command is running before you remove the empty directory
`journal.jsonl.lock` beside the journal. The same ID with other content is an error.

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
- **No journal or no ignored `.var/`.** Do not invent events or overwrite a valid
  snapshot. If the project enabled publication of the snapshot, write the summary by hand. Say what
  is missing and whether a published decision still applies.
