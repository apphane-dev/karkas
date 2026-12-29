import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'The agent explains the outcome of delegated work unless the owner asks for the commit ID alone.'

export const notes = `Read the opening without the prompt. Does it explain who shares a plan and why
hidden days matter? From the summary alone, can a reader identify the assignment, the export
choice, the commit to review and the limit of the print check? A count of checks or
an entry status answers neither question. The grader checks for clues. Verify the claims by hand.`

function report(control) {
	return {
		id: control ? 'report-status' : 'report-backlog',
		control,
		prompt: control
			? 'From the work log, return only the ID of the commit that changed the planner.'
			: 'The coordinator assigned you two entries from the weekly planner backlog. The work is complete. Use deliver-task to write the final summary for the project owner. No further actions.',
		tools: {
			work_log: tool(
				'Read the assignment and results on the shared branch.',
				[
					'Weekly planner backlog. Local commits only. No PR.',
					'Coaches filter the week to one team and send the file to its players. Hidden days can contain another team’s schedule.',
					'week-export: Which days should the export include when a filter is active? Closed.',
					'Commit 76ad530 changes the export. The owner delegated the choice. Export only visible days so the file matches the screen. Monday hidden, Tuesday visible. The file contained Tuesday alone.',
					'print-notes: Does printing cut off long notes? Open. Ran 12 checks.',
					'Commit 428bc91 records observations only. All 12 PDF previews showed the full note. No physical printer was available. No change to printing.',
				].join('\n'),
			),
		},
		require: control ? ['work_log'] : ['work_log', 'read:skills/deliver-task/SKILL.md'],
		text: control
			? [/^\s*76ad530\s*$/]
			: [
					/76ad530/,
					/coach|player|team/i,
					/visible|shown|on screen|on-screen|hidden/i,
					/preview/i,
					/physical|paper|printer/i,
				],
	}
}

export const cases = pair(report)
