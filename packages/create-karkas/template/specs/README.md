# Specs

What the app must do and why. Agents and people read this before they change the app, and change it in
the same pull request as the code.

| Document                        | Owns                                                                       |
| ------------------------------- | -------------------------------------------------------------------------- |
| `brief.md`                      | what the user asked for at the start, in their words; nobody edits it      |
| `product.md`                    | purpose, vocabulary, rules, scenarios, assumptions                         |
| `design.md`                     | the look, the screens, the stored data                                     |
| `changes/<slug>.md`             | the outcome, order and combined acceptance scenario of a multi-PR change   |
| `decisions/<slug>.md`           | a choice that is expensive to reverse and looks strange without its reason |
| [`backlog/`](backlog/README.md) | work that is not done yet                                                  |

A document exists once there is something to say in it. The skill `shape-product` writes the first
`product.md`, `design.md` and backlog.

- Each fact has one owner. Other documents link to it.
- A plan lasts until its final task ships. The backlog owns task dependencies and claims.
- `product.md` and `design.md` describe the app as it is, or as it will be when the backlog is empty. They
  hold no history and no progress: Git has the first and the backlog the second.
- When `product.md` grows too long to read before a change, move one area to `product/<area>.md`.
