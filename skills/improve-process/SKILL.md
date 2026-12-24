---
name: improve-process
description: Use when asked why agents repeat a mistake, why review missed a defect, or how to test a proposed change to project instructions or skills.
---

# Improve the process

Find one concrete failure and the behaviour that would have prevented it. Check the original
request, result, relevant instructions, review findings and fixes. Use only material the user
has made available. State what you could verify.

- Did the right skill load? Check its description and the routing in `AGENTS.md`.
- Was the rule missing, ambiguous or contradicted by a different path such as an experiment?
- Did the reviewer see the whole change? Did the author fix only the examples it named?

Choose the smallest correction at the source. Prefer a type or an existing check for a mechanical
rule. For a judgment call, change the instruction that owns it. Keep the rule independent of
the incident. Edit project-owned files or the source of a shared skill, never installed links.

## Test the correction

When asked to make the change, define what would count as failure before trying it. Replay
the original request in an isolated copy with and without the correction. Use fresh contexts
when authorized. Keep the prompt neutral. Inspect the resulting code or behaviour, including
the mode in which the problem occurred. A good plan proves only the planning step.

Try a different task where the rule applies and one where it should leave the agent alone.
Report the inputs, results, extra work the rule caused and anything you could not replay.
If the change adds work without preventing the failure, reconsider it before proposing adoption.
Keep private examples out of published instructions.
