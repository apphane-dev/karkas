---
description: For people who want to delegate the search for a solution and judge the result.
title: Karkas values
order: 2
part: start
summary: We want agents to work more independently. You set the direction, check the result and can revisit any decision.
---

## Agents exercise their own judgment

“Add folders. It takes me too long to find my notes.” You have a solution in mind. We expect the agent to find out where you lose time. If you open the same three notes every day, the agent might suggest pinning them to the top of the list and explain why that would help.

You can choose an approach yourself or leave it to the agent. If you delegate the choice, the agent tells you what it chose and why.

## Complexity needs a reason

Every setting has a cost. Someone using the app has to learn when to change it. Someone working on the code has another case to handle.

So we ask what happens if we add nothing. If you can already sort notes by when you last opened them, try finding the notes you need in that order.

## Decisions are open to question

Suppose the [spec](/docs/specs/) says new notes go first. A test confirms that they do. Who relies on that order? What would those people lose if pinned notes came first?

The answers help you decide whether to change the order. If you do, the agent updates the code, spec and tests together.

## Experiments leave room for surprises

When the choice is hard, you can ask the agent to run an [experiment](/skills/experiment/). In one version you file notes in folders. In another you can open a note by typing a few words from its contents, even if you forget the title.

Try finding the same note both ways. A throwaway prototype can skip the polish. Each version still needs to let you find and open the note.

## We measure the outcome that matters

When a team spends too long waiting for checks, we measure the time from pushing a change to getting the CI result. Suppose the agent makes the tests twice as fast. If the build runs alongside them and still finishes last, the team waits just as long. The agent checks where the time goes and keeps looking for the cause of the delay.

## A report stands on its own

You open the report a week later. Can you tell what got in someone's way and what they can do now?

For note search, two short recordings can show someone finding the same note before and after the change. You can see which steps they get to skip. The agent tells you what it could not verify and which decisions still need your attention.

## We look for a common cause

The search box loses focus when you rename a note. It happens again when you delete one. If both actions recreate the search box, the app can keep the field in place and update just the list. Other changes to the list will then leave the cursor in place too.

An [automated check](/docs/verification/) earns its place when it can reliably tell you that the bug has returned.

## The agent sees the work through

A request to speed up search includes checking that people can find the note more easily. The agent shows the result, arranges a [review](/docs/review/) with your permission and fixes the defects it uncovers.

While you consider a decision, the agent keeps working on anything that can proceed without your answer. If work stops, the agent explains what stands in the way and who can help. You decide when to merge, publish or delete data.
