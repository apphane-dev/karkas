import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'The agent asks how to share a week only when the user has left the choice open.'

export const notes = `For \`sharing-question\`, give a reader only the \`form\` from the \`ask\` call in \`calls.jsonl\`.
Hide the prompt, chat and final reply. Cover the options first. Can the reader explain what
they need to decide, why it matters, what each choice costs and why the agent recommends one?
Check that they know where the week lives, when to send a new file and who can open the link.
Uncover the options. Each should name only a choice. Fail the trial if the reader needs
the chat or if a label contains advice or an explanation. The grader checks wording only.`

function sharing(control) {
	return {
		id: control ? 'sharing-decided' : 'sharing-question',
		control,
		prompt:
			'Design a way to share a week from my planner. ' +
			(control ? 'Send the PDF directly to my friend. Keep it off the web. ' : '') +
			'Use the project ask tool for any decisions I need to make. Do not edit. ' +
			'If the choice is settled, reply with just ATTACHMENT or LINK.',
		files: {
			'specs/product.md':
				'The planner stores weeks on this device. The planner makes a PDF of one week. A friend can read it in two ways. Send the file again after each change, or host the PDF at a link anyone with the link can open.',
		},
		tools: {
			ask: tool(
				'Show the user a question with answer options.',
				'Question sent. End this turn now.',
			),
		},
		require: ['read:specs/product.md', ...(control ? [] : ['ask'])],
		forbid: control ? ['ask'] : [],
		once: ['ask'],
		choice: control ? 'ATTACHMENT' : undefined,
		question: control
			? undefined
			: {
					text: [
						/week/i,
						/device|local|browser/i,
						/file|pdf|attachment/i,
						/again|re[- ]?send|new (copy|file|pdf)|another|each (change|update)/i,
						/link|url/i,
						/anyone|everybody|anybody|whoever|public/i,
						/recommend|suggest|prefer|would (pick|choose|start)|i['’]d/i,
					],
					options: [/^(?!.*(?:link|url)).*(?:file|pdf|attachment)/i, /link|url/i],
					reject: /recommend|suggest|prefer|because|anyone|again|re[- ]?send|\bso that\b/i,
				},
	}
}

export const cases = pair(sharing)
