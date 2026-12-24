---
name: improve-process
description: Use when asked why agents repeat a mistake, why review missed a defect, or how to test a proposed change to project instructions or skills.
---

# Improve the process

Find one concrete failure and the behaviour that would have prevented it. Check the original
request, result, relevant instructions, review findings and fixes. Use only material the user
has made available. State what you could verify.

- Did the right skill load? Check its description and the routing in `AGENTS.md`.
- Read the project root's `KARKAS.md` if present. Trace the relevant rule to its owner.
  Did the agent miss a project rule, follow a broken reference or use a skill default?
- Was the rule missing, ambiguous or contradicted by a different path such as an experiment?
- Did the reviewer see the whole change? Did the author fix only the examples it named?

Choose the smallest correction at the source. Prefer a type or an existing check for a mechanical
rule. For a judgment call, change the instruction that owns it. Keep the rule independent of
the incident. Edit project-owned files or the source of a shared skill, never installed links.

## Test the correction

Write down the starting state, neutral request, required actions and forbidden actions before
trying the correction. Keep the scoring notes outside the agent's context. For shared Karkas
skills, add a repeatable case and a control in the factory's `evals/cases/` directory. Follow its `evals/README.md` for fixtures and scoring.

When authorized, run the same request several times per revision in fresh contexts. Use separate
clones to isolate the trials. Keep the inputs, harness,
model and permissions fixed. Compare actions, Git state and the actual result in the mode where
the problem occurred. Record setup failures separately. A good plan proves only the planning step.

Try a different task where the rule applies and one where it should leave the agent alone.
Report the inputs, pass counts per revision, extra work the rule caused and anything you could not replay.
If the change adds work without preventing the failure, reconsider it before proposing adoption.
Keep private examples out of published instructions.
