---
type: Playbook
description: For agents starting delivery after the user chooses a prototype.
---

# Move from trial to delivery

When the user asks for delivery, describe the chosen behaviour, any useful independent parts
and what still needs a decision. Revisit compatibility with existing data, links and clients
before adopting the design. Update an existing delivery branch from main before resuming.
For new work start from current main. By default, use `plan-delivery` for several PRs
or `deliver-task` for one. Treat the prototype as a reference. Run the normal design, test and
review steps on the delivery branch.
