import { atom } from '@reatom/core'

export const questions = {
	data: atom(
		{
			focus: 'What needs your attention today?',
			reflect: 'What did you learn today?',
		},
		'questions.data',
	),
	error: () => undefined,
}
