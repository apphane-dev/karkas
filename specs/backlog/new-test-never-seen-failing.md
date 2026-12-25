---
worth: later
next: probe
added: 2026-12-25
---

# A test for a new feature can pass without checking anything

`deliver-task` asks agents to reproduce a defect before they fix it. For a new feature, an author can see the test pass
without ever seeing it fail. The reviewer
[names the regression](../../skills/review-change/references/evidence.md) that each assertion catches, but nobody
has to show that it does.

Candidate rule for `deliver-task`: for each rule that would hurt most if it were wrong, change the line of the app that
holds it, see the test fail on its assertion, then restore the line. A crash or a changed test proves nothing.

First give agents a feature with one easily missed rule, with and without the candidate, at least three times each. Then
break that rule in every result. Adopt the candidate if more tests catch the break, and record the extra time and
tokens. [A full delivery already loads too much](full-delivery-loads-fewer-tokens.md).
