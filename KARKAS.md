<!-- For agents applying process skills in Karkas. -->

# Project workflow

These rules direct the process skills in this repository. Other decisions use the skill defaults.

## Backlog

[The backlog](specs/backlog/README.md) holds deferred work. A request starts without an entry.
Run `mise run backlog` to list the entries.

## Specs

[The spec map](specs/README.md) names the owner of each fact. Domain terms are in the
[glossary](specs/product.md#glossary). How the repository works is in [docs](docs/README.md).

## Verification

`hk check --all` runs formatting, lint, the skill lock, the spec checks and the audit of
changed code. Run it for every change, with the tests of the parts you touched:

| Change | Also run |
| --- | --- |
| `skills/` | `mise run //site:test`. When behaviour changes, compare revisions with the [evals](evals/README.md). |
| `skills/onboard-project/references/project/`, `skills/deliver-task/scripts/`, `checks/` or `evals/` | `mise run test` |
| `site/` | `mise run //site:test`. Look at both languages at phone and laptop widths. |

`mise run ci` is the full pipeline. `mise run verify` runs it and saves local evidence. The
product spec has no numbered scenarios, so for `accept-app` agree on the part to test and the
steps with the user.

For changes to skills, templates, agent instructions or context measurement, include the
[context comparison](evals/context.md) in Evidence. Check both SHAs. Summarize startup and
entry costs, link the per-skill report and distinguish estimates from observed requests.

Evidence: PR artifacts on `apphane-dev/karkas`.

- Original prompt: publish. Mark the names that [Public text](AGENTS.md#decisions) forbids as removed.
- Transcript: do not publish.
- Journal snapshot: publish.

## Review

Every change needs a formal APPROVE before it goes to `main`, on the exact version you hand over,
the last fix included. The reviewer did not write the change. Run a review loop with Astra 6.3,
with the `sol-loop` skill if your harness has it. [AGENTS.md](AGENTS.md#decisions) permits that delegation.
If Astra is unavailable, say so and leave the change unapproved. Do not substitute a model.

This is stricter than `deliver-task`, which needs no new round after an approval for a fix that
leaves behaviour unchanged. Its limit of three rounds in a row applies here too. A change that
reaches the limit stays unapproved, and the user decides what happens next.

Use `review-change` for severity and verdicts. Check text against
[Shared rules](AGENTS.md#shared-rules).
