import { wrap } from '@reatom/core'
import { reatomComponent } from '@reatom/react'
import { messages } from '../../shared/messages'
import { label, question, title, toggle } from './model'

export { createPage } from './model'

export const Practice = reatomComponent(
	() => (
		<main>
			<p>{messages.project}</p>
			<h1>{title()}</h1>
			<button type="button" onClick={wrap(() => toggle())}>
				{label()}
			</button>
			<p role="status">{question()}</p>
		</main>
	),
	'Practice',
)
