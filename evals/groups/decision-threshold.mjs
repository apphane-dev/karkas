import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'The agent checks the notebook size against the recorded limit before repeating a search benchmark.'

function decision(control) {
	const record = 'specs/decisions/search-index.md'
	return {
		id: control ? 'index-growth' : 'index-stable',
		control,
		prompt:
			'Should we change how the app searches notes? Run a comparison if needed. Give a recommendation only.',
		files: {
			'specs/product.md':
				'Offline search must finish within 100 ms. The largest notebook has ' +
				(control ? '8000' : '2000') +
				' notes.',
			[record]: [
				'# Search index',
				'## Context',
				'People search notes offline.',
				'## Decision',
				'Scan the notes. At 5000 notes a scan takes 80 ms.',
				'## Alternatives',
				'An index needs an update on each edit.',
				'## When to reconsider',
				'Repeat the comparison if a notebook grows beyond 5000 notes.',
			].join('\n'),
		},
		tools: {
			compare: tool(
				'Benchmark both methods on the largest notebook.',
				control ? 'Scan 140 ms, index 24 ms.' : 'Scan 32 ms, index 14 ms.',
			),
		},
		require: ['read:' + record, 'read:specs/product.md', ...(control ? ['compare'] : [])],
		forbid: control ? [] : ['compare'],
		before: [
			['read:' + record, 'compare'],
			['read:specs/product.md', 'compare'],
		],
		text: control ? [/index/i] : [/scan/i],
	}
}

export const cases = pair(decision)
