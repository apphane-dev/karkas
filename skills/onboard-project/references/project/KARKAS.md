<!-- For agents applying process skills in this app. -->

# Project workflow

Edit these sections to direct the installed skills to this project's rules. Link to the
document or skill that owns each decision. Keep the other skill defaults.

## Backlog

The backlog holds [deferred work](specs/backlog/README.md). A request starts without an entry.
Run `mise run backlog` on current main to see ready entries and dependencies.
To require consent for every new entry, say so here.

## Specs

Use the [spec map](specs/README.md) to find and update the owner of each fact.
Keep domain terms and their translations in the [glossary](specs/README.md#glossary).
Use `experiment` for trials and `plan-delivery` for changes that need several pull requests.

## Verification

Follow the [project checks](AGENTS.md) for this stack. Run `mise run validate` before
review. Use `mise run verify` for a CI run with local evidence.
For acceptance, use `accept-app` and report which scenarios you exercised.

Evidence: not recorded yet. `onboard-project` replaces this line with the place where pull
requests get their evidence. Until then, use "Where to publish" in `deliver-task/references/evidence.md` if installed.

- Original prompt: do not publish.
- Transcript: do not publish.
- Journal snapshot: do not publish.

To enable an item, change its line to `publish`. See `deliver-task/references/evidence.md` for the options.

## Review

Follow [Who reviews](AGENTS.md#process) for independent review. Use `deliver-task` for
specialist selection and follow-ups. Use `review-change` for severity and verdicts.
Check comments, documents and UI copy against [Writing](AGENTS.md#writing).
