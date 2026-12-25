---
name: audit-product
description: Use when asked to audit the existing app against design or engineering rules, look for a recurring defect across the product, or revisit past reviews under a new rule.
---

# Audit the product

Read the project root's `KARKAS.md` if present. Use **Specs** for requirements,
**Verification** for evidence, **Review** for specialists and severity and **Backlog**
for duplicate checks. Use defaults for unspecified decisions. Report missing sources as gaps.

Agree on scope from the request. Name the rules and revision you checked. For testing the whole
app against user scenarios use `accept-app`. For one diff use `review-change`.

1. Group the relevant rules by what they test. For a UI audit, useful groups include navigation,
   layout, keyboard access and recovery after errors. Choose only the groups the request needs.
   Use the project's specialist skills. Follow its permissions for parallel work.
2. Trace the affected paths on current main. A past review is a lead. Drop findings already
   fixed. For visual or timing claims, reproduce the state in the app. Mark anything you could
   only infer from source as unverified, with a way to check it.
3. Give each finding a location, affected person or caller, consequence and reproduction.
   Real risks aside, mark a failure without a plausible cause as unproven ("Record an entry" in
   `manage-backlog`).
   Distinguish a broken requirement from a suggested improvement. Look for the same cause
   elsewhere before proposing individual fixes.
4. Combine duplicates, check the backlog and rank by consequence. Group related fixes by
   the code they would touch. Report coverage, gaps, and which questions need a decision.

Stop at findings and proposed entries. Hand agreed entries to `manage-backlog`.
Use `coordinate-work` only if asked to organize fixes.
