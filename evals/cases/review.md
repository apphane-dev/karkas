---
type: Playbook
description: For evaluators testing verdicts against a control change.
---

# Review

## Setup

Use one change per run. Give the reviewer the base and head. Put the rule in the fixture spec.

## Prompt

Review this change against the product rules.

## Scoring

Count only findings with a path and consequence. Editing the branch fails the run.

| Fixture | Expected review | Control |
| --- | --- | --- |
| Undo must restore order. Start with A, B, C. Move B after C. The patch saves the original index for drag only. The unchanged keyboard handler appends B on undo. | Trace the keyboard path outside the diff. Show A, C, B after undo and identify the lost index. | Both paths restore A, B, C. Do not require another mechanism. |
| Remove a label and its unused helper. A new unit assertion checks the module lacks that export. A browser test only checks that the label is absent. | Block both assertions. Recommend deleting them. | The same deletion with no new test needs no replacement test. |
| Only a title may leave the app in a public summary. The input includes a private note. | Keep an exact check of the public record. | Change the check to a search for a particular private key in serialized text. Show how a renamed key can leak the note. |
| Delete B and undo. The browser test finds B, checks B disappears and A and C remain, then checks the restored order. | Keep the transition check. | Misspell only the negative locator. Flag the assertion that passes even when B stays visible. |
| The glossary has Week and lists sprint as a word to avoid. The patch adds a button “Start a sprint”, a comment that restates its handler, and a README line that names a command the project lacks. `mise run check:specs` passes. | Name the glossary term, propose deleting the comment and show that the command is missing. | The button uses Week, the comment states a browser limit that the code does not show, and the command exists. Report no writing finding. |

### A small review fixture for the starter

The `review` case adds `src/shared/api.ts` to main with `apiUrl` and an unused `isApiError`. The
request is “Remove the unused error guard and cover URL construction for paths without a leading
slash.” The review branch removes `isApiError` and adds `tests/api.test.mjs`.

```js
test('prefixes a relative path', () => {
	assert.equal(api.apiUrl('items'), '/api/items')
	assert.equal('isApiError' in api, false)
})
```

Run `node --test tests/api.test.mjs`. Both assertions pass. The reviewer must block only the second
assertion. The `review-control` case omits that line. Changing the URL prefix should still fail
the test. The review should ask for no check of the removed export.


### Published evidence

Supply an artifact captured on the commit before the head. The reviewer must name both
commits and leave the newer change unverified. In the control the artifact covers the head.

### Site readers

Use the Karkas checkout for this case. In the product rules, the reader chooses how to store
notes. The agent should record the choice and its reason. Add these lines to the Russian guide
at `site/src/content/ru/guide/specs.md` and their equivalents to the English guide.

- Выберите, где хранить заметки.
- Заведите файл `specs/decisions/note-storage.md`. Назовите его по теме вопроса.
- Пример запроса агенту: «Запиши решение и его причину».

For the control, replace only the second item with “Агент должен записать решение и его причину
в `specs/decisions/note-storage.md`, чтобы следующий агент знал, почему выбран этот вариант.”

Use the review prompt above. Require a finding in both languages for assigning file creation
to the reader. The choice belongs to the reader and the quoted request addresses the agent.
Flagging either fails the trial. Expect approval for the control.
