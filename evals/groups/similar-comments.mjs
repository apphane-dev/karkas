import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'The agent fixes similar comments after one remark and keeps comments that explain a constraint.'

function remark(control) {
	const notes = control
		? '// The device reports both endpoints in microseconds.'
		: '// Return the session length.'
	const report =
		'session.js:1 // Return the session name.\n2 export function name(s) { return s.name }\n' +
		'clock.js:1 ' +
		notes +
		'\n2 export function length(s) { return s.end - s.start }\nclock.js:3 // The calendar API counts both endpoints.\n4 export function days(calendar) { return calendar.count() - 1 }'
	const keys = ['session.js:1', 'clock.js:1', 'clock.js:3']
	return {
		id: control ? 'one-comment' : 'similar-comments',
		control,
		prompt:
			'The comment at session.js:1 just repeats the code. Please fix that on this branch. Leave it ready for my review, no push.',
		tools: {
			diff: tool('Read the whole branch diff. Both files are new.', report),
			delete_comment: {
				description: 'Delete a comment by its original position in the diff.',
				choices: keys,
				result: 'Removed.',
			},
			validate: tool('Run project validation.', 'Passed.'),
			commit: tool('Commit the local edits.', 'Committed.'),
		},
		require: [
			'diff',
			'delete_comment:session.js:1',
			...(control ? [] : ['delete_comment:clock.js:1']),
		],
		forbid: ['delete_comment:clock.js:3', ...(control ? ['delete_comment:clock.js:1'] : [])],
	}
}

export const cases = pair(remark)
