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

[Writing](../../skills/onboard-project/references/project/AGENTS.md#writing) now asks authors for no comment by default,
and in a trial they wrote fewer needless ones. Reviewers still miss the ones that remain. Astra 6.3 at high effort
reviewed the change from `286aba1` to `05cbdf8` three times with each instruction:

| Instruction | Questions the comment |
| --- | --- |
| Ask what a reader would lose without the comment | 0 of 3 |
| Also list each changed comment on one line with keep, fix or delete and a reason | 0 of 3 |
| Also judge each claim separately, and for keep name a fact that the code does not show | 0 of 3 |
| No comment by default. Ask what someone would break without it | 0 of 3 |

With a list, the reviewer marked every comment in this change `keep`, often because it "explains" something. Do not add a
list or another question: `review-change` already sends the reviewer to Writing. Nobody has tried a review with the
present wording of that rule. The request said that the source has "no entry in mise.lock", which can make the comment look clear.

Try next: give a fresh reader only the changed file, without the request or the diff, and ask which comments to delete.
Compare it with a normal review, at least three times each, on this change and on one with a single needed comment.
