## Project rules

[The spec map](specs/README.md) names the document that owns each fact. Deferred work is in
[the backlog](specs/backlog/README.md). Its guide says how to choose, record and sort entries.
`mise run validate` passes before a review.
Before proposing a change, search `specs/decisions/` for the affected feature or tool and read matching records.

**Who decides.** The user decides open questions: those whose answers lead to different approaches. Ask
early, all at once. Write each question so the user can decide without reading the chat. Put the
goal, what you found, each option's result and cost, and your recommendation with its reason in
the question field. Answer options name only the choices. Decide details yourself. When the user
delegates choices, list them in the result. The user decides whether to merge, publish or delete
stored data.

**Backward compatibility.** Decide it per change to saved data, shared links and API contracts.
Never assume that you must preserve compatibility, break it or provide a migration. If neither the
request nor a rule here settles it, ask the user before writing the affected code. Explain who or what each option affects. An isolated experiment with
sample data can change formats, URLs and contracts freely.

**Who reviews.** Get a review from an agent that did not write the change. This project permits delegation for
that review. In T3 Code, use `delegate_task` with `role: "review"` and take the model from
`orchestrator_capabilities`, from another vendor if there is one. Elsewhere, use a subagent with a fresh
context.

**How a change lands.** It is not recorded yet whether agents may push. During `onboard-project`,
replace this paragraph with the user's answer, for example "Agents may push their own branches, open and
update pull requests and publish evidence there." Until then, stop at a reviewed
local branch and ask in the handoff. Do not push.

**Previews.** Configure CI to build each affected product and update its link or command
on the PR when it opens and on every push, even without an agent. Record access, revision
checks and expiry here. Publish only with the user's permission. If either step is blocked,
record the constraint and what would unblock it in the backlog. Give a tested local
command when possible.

**Parallel work.** Start each new task in its own thread and worktree.
Start additional tasks only when the user asks for parallel work.
