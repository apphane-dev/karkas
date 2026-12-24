# Work journal

The journal is `.var/deliver-task/journal.jsonl` in the worktree, one JSON object per line. The script
`scripts/pr-journal.mjs` of `deliver-task` adds the lines and never changes one. It needs Node 18.12 or
newer and a `.var/` that Git ignores. When to record is under "Work journal" in `deliver-task`.

## Commands

Run them in the worktree. SKILL is the folder of `deliver-task`. Texts come from standard input.

```sh
node SKILL/scripts/pr-journal.mjs start ORIGIN SOURCE < request.txt
node SKILL/scripts/pr-journal.mjs change ID SOURCE < change.txt
node SKILL/scripts/pr-journal.mjs decision ID merge HEAD_SHA 2026-12-24
node SKILL/scripts/pr-journal.mjs decision ID unknown
node SKILL/scripts/pr-journal.mjs prepare HEAD_SHA PERMISSION > .var/deliver-task/current.json
node SKILL/scripts/pr-journal.mjs prompt > .var/deliver-task/original-prompt.md
```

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
- **No journal, no Node or no ignored `.var/`.** Write the sentence for the pull request by hand and say
  what is missing. Do not invent events, and leave a valid published snapshot as it is. If it names a
  decision that no longer applies, say so in that sentence.
