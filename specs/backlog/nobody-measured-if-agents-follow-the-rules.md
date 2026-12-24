---
worth: later
next: probe
added: 2026-12-24
---

# We do not know whether agents follow the rules

The [eval cases](../../evals/README.md) exist, and their checker is tested without a model. No case has
been run with one. So every claim that a skill changes what an agent does is an assumption.

Run each case at least three times on the current skills in fresh threads and record the passes per case.
This costs model calls, so agree on the harness, the model and the budget with the user first.
