## Review

Every change needs a formal APPROVE before it goes to `main`, on the exact version you hand over,
the last fix included. The reviewer did not write the change. Run a review loop with Astra 6.3, with the
`sol-loop` skill if your harness has it. If Astra is unavailable, say so and leave the change
unapproved. Do not substitute a model.

Stop after three rounds in a row without approval. The change stays unapproved, and the user decides
what happens next. After an approval, any further fix needs a new round. This is stricter than
`deliver-task`. Check text against [Shared rules](#shared-rules).

For prose changes, include the reader rule in the review brief. Check each changed heading,
list item, table row and passage in every language against the workflow. Who reads it and who does the work?
If it assigns work to the wrong person, block approval, quote the line and name the actual actor.
