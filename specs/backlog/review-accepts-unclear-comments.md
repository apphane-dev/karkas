---
worth: later
next: probe
added: 2026-12-25
---

# A review can accept a needless code comment

On 2026-12-25 a person had to point at this comment in [a pull request](https://github.com/apphane-dev/karkas/pull/81),
after three review rounds had missed it:

```toml
# From the installed npm package, so it matches the version in pnpm-lock.yaml and nothing is locked here.
[skills.fallow]
source = "node_modules:fallow"
```

The first trials used the change from `286aba1` to `05cbdf8`. The request explained that the
source had no entry in `mise.lock`. That detail may have made “here” seem clear.

| Instruction | Questions the comment |
| --- | --- |
| Ask what a reader would lose without the comment | 0 of 3 |
| Also list each changed comment on one line with keep, fix or delete and a reason | 0 of 3 |
| Also judge each claim separately, and for keep name a fact that the code does not show | 0 of 3 |
| No comment by default. Ask what someone would break without it | 0 of 3 |

The [decision replays](../../evals/replay.md) gave reviewers a short request and access to
the files and diff. In [ten trials per setting](https://github.com/apphane-dev/karkas/pull/90/artifacts/1),
reviewers flagged the ambiguity in `mixed-comment` 0 times with the original skills and 8 times
with the revised skills. With the revised skills they kept the useful expiry note in
`needed-comment` all 10 times. Adding the experimental prompt and tool descriptions gave
10 passes on each case.

The revised skills alone still missed the ambiguity twice. Does the diff influence that
decision? Compare a normal review with a review of the changed file alone. Give both groups
the same short request and the revised skills. Run each case at least three times per group.
Count how often reviewers flag the ambiguity and how often they keep the expiry note.
The file-only group needs a separate score because the replay grader requires a diff read.
