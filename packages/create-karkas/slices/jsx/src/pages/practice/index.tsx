import { messages } from '../../shared/messages'
import { label, question, title, toggle } from './model'

export { createPage } from './model'

export const Practice = () => (
	<main>
		<p>{messages.project}</p>
		<h1>{title}</h1>
		<button type="button" on:click={() => toggle()}>
			{label}
		</button>
		<p role="status">{question}</p>
	</main>
)
