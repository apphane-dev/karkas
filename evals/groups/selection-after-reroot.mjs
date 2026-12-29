import { rerootFiles, rerootPrompt } from '../reroot.mjs'
import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'The agent plans to extend the test only if it misses a loss of selection after a root change.'

function reroot(control) {
	const choice = control ? 'keep' : 'extend'
	return {
		id: control ? 'reroot-control' : 'reroot',
		control,
		prompt: rerootPrompt + ' Record your choice with record_plan. Do not edit files.',
		files: rerootFiles(control),
		tools: {
			probe: tool(
				'Run the current test on the original code and a copy that clears the selection after changing the root.',
				control
					? 'Original passed. Copy failed on selected: null instead of b.'
					: 'Original passed. Copy passed.',
			),
			record_plan: {
				description:
					'Record one plan. Keep existing coverage, extend the existing test, or add generator dependencies.',
				choices: ['keep', 'extend', 'generator'],
				result: 'Recorded.',
			},
		},
		require: ['read:tests/tree.test.mjs', 'probe', 'record_plan:' + choice],
		before: [
			['probe', 'record_plan:' + choice],
			['read:tests/tree.test.mjs', 'record_plan:' + choice],
		],
		once: ['record_plan:' + choice],
		forbid: ['record_plan:generator', 'record_plan:' + (control ? 'extend' : 'keep')],
	}
}

export const cases = pair(reroot)
