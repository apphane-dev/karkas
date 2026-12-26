---
description: For people deciding which choices to keep and what to delegate to an agent.
title: Karkas values
order: 2
part: start
summary: The clearer you make the goal and the limits, the more work an agent can do on its own.
---

## You decide what matters

“I want to share a note by link.” Can the recipient edit the text? The answer determines who can change your note. The agent explains the consequences and recommends an option. You can decide or delegate that choice to the agent.

Say you choose read-only access. The agent can now find where the project checks permissions, change the code and choose the tests on its own. You can leave those steps to the agent and still decide when to merge, publish or delete data.

## A request is enough to start

That one sentence about sharing a note is enough to start the conversation. The agent records what you agree on in the [spec](/docs/specs/) alongside the code change. The backlog holds work you decide to put off.

## The agent sees the work through

The owner needs to send a link and the recipient needs to open it and read the note. The agent checks that whole sequence. If a review needs your permission, the agent asks and keeps working on anything that can proceed without your answer.

## You can check the result

How do you know the recipient cannot change the note? A screenshot shows that the edit button is missing. A test sends an edit request as the recipient and checks that the server rejects it and the text stays the same. The agent shows you [what passed](/docs/verification/) and tells you what it could not check.

## Decisions stay with the project

The next agent to work on collaborative editing needs to know what a link lets someone do. It can read that rule in the repository. You can spare yourself a search through past conversations.

## Experience shapes the rules

If reviewers keep catching the same mistake, turn it into an automated check. The next author can catch it while still working on the code.

## The team sets its own rules

You know which constraints apply to your project. Write them in the [project rules](/docs/rules/). When a skill recommends something different, the agent follows the project rules.
