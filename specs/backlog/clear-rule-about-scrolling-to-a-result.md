---
worth: later
next: decision
added: 2026-12-25
---

# Projects should have a clear rule about scrolling to the result of an action

The [shipped rule](../../skills/onboard-project/references/project/AGENTS.md#interface) calls for a stable scroll position
"unless the action calls for movement". It does not say whether a result below the screen is such a call. On a
phone a scroll to the result can take the pressed control off the screen.

On 2026-12-25 six runs with Opus 5.6 built the same interaction, three with the rules at `b024d0c` and three at
`b6ad018`, which has the present rule. In a browser the page scrolled to the explanation in three and two of them. The
sample is small, two of the six runs saw fragments of another run, and the results are not published. The run that read
part of another solution, described in [parallel trials](parallel-trials-change-each-other.md), is excluded from the six.

Options:

- Never scroll to a result (recommended). Candidate: "An action does not scroll the page to its result, and the control
  a person pressed stays where it was; only navigation that a person asks for and focus on an error after a failed
  submit may scroll."
- Ask the user in each case. This fits every layout and costs a question each time.
- Allow the scroll while the pressed control stays on screen. The page still moves under the person's finger.
