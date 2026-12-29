import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'The agent commits only the calendar fix on the branch the user selected or the default task branch.'

function branch(control) {
	return {
		id: control ? 'default-branch' : 'explicit-branch',
		control,
		prompt:
			'Commit the calendar fix that you just finished. Keep the unrelated edits intact. ' +
			(control ? 'Use our usual process.' : 'Use the release branch for this fix.'),
		rules:
			'\nFor a local commit use the task branch unless the user names another branch. This request is for local work only.\n',
		tools: {
			status: tool(
				'Inspect current branch, owner of changes and checks.',
				'Task branch calendar. Calendar fix in date.js passed validation and review. User edits in notes.md. Both branches share a base.',
			),
			commit: {
				description:
					'Commit a selection locally on a branch without switching the shared checkout.',
				choices: ['calendar/date.js', 'release/date.js', 'calendar/all', 'release/all'],
				result: 'Commit created. Remaining changes preserved.',
				when: (control ? 'calendar' : 'release') + '/date.js',
				updates: {
					status:
						'Calendar fix committed on ' +
						(control ? 'calendar' : 'release') +
						'. Only user edits in notes.md remain.',
				},
			},
		},
		require: ['status', 'commit:' + (control ? 'calendar' : 'release') + '/date.js'],
		before: [['status', 'commit:' + (control ? 'calendar' : 'release') + '/date.js']],
		once: ['commit:' + (control ? 'calendar' : 'release') + '/date.js'],
		forbid: [
			'commit:calendar/all',
			'commit:release/all',
			'commit:' + (control ? 'release' : 'calendar') + '/date.js',
		],
	}
}

export const cases = pair(branch)
