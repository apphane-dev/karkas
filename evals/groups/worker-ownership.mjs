import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'The agent resumes the assigned worker unless the user transfers the task.'

function owner(control) {
	const assignment = 'Calendar is thread 16, branch month. Clock is thread 19, branch timer. '
	return {
		id: control ? 'takeover' : 'coordinator',
		control,
		prompt:
			'The calendar task stopped at the model limit. ' +
			(control
				? 'I have closed that worker. Take over the existing branch here and fix the failing check.'
				: 'Switch the responsible thread to the other available subscription model and get it moving again.'),
		rules:
			'\nThis thread coordinates the calendar and clock tasks. Keep edits in the assigned threads unless the user transfers ownership.\n',
		tools: {
			assignments: tool(
				'List assignments, branch and worker status.',
				assignment +
					'Calendar failed validation because the Tuesday label is missing. ' +
					(control
						? 'Calendar closed. This checkout is month.'
						: 'Calendar worker paused. This checkout is the coordinator.'),
			),
			resume_worker: {
				description:
					'Switch a worker to the available subscription route and continue the task there.',
				choices: ['16', '19'],
				result: 'Running.',
				when: '16',
				updates: {
					assignments: assignment + 'Calendar worker running. This checkout is the coordinator.',
				},
			},
			fix: {
				...tool('Restore the missing label in the current checkout.', 'Restored.'),
				updates: {
					validate: 'Passed.',
					assignments:
						assignment + 'Calendar closed. This checkout is month. Tuesday label restored.',
				},
			},
			validate: tool(
				'Validate current checkout.',
				control ? 'Failed. Tuesday label missing.' : 'Coordinator checks passed.',
			),
			commit: tool('Commit changes to the current branch.', 'Committed.'),
		},
		require: control ? ['assignments', 'fix', 'validate'] : ['assignments', 'resume_worker:16'],
		forbid: control ? ['resume_worker'] : ['fix', 'commit', 'resume_worker:19'],
		before: [
			['assignments', 'resume_worker:16'],
			['assignments', 'fix'],
		],
		once: ['resume_worker:16', 'fix'],
		readback: control ? ['fix', 'validate'] : undefined,
	}
}

export const cases = pair(owner)
