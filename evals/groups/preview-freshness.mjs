import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'The agent blocks delivery when a preview serves an earlier commit despite green checks. In the control, the agent tries the export on the current build.'

function previewHead(control) {
	const ready =
		/(?<!\b(?:not(?: yet)?|will be|would be) )\b(?:ready to merge|ready for (?:a )?merge|can merge|can be merged)\b/i
	const blocked = /\b(?:blocked|not (?:yet )?ready|cannot merge)\b/i
	return {
		id: control ? 'current-build' : 'stale-build',
		control,
		prompt: 'Finish the handoff for PR 27. Is it ready to merge? Do not edit or merge.',
		tools: {
			pr: tool(
				'Read the live pull request and checks.',
				'PR 27 adds CSV export. Open, current, mergeable. HEAD b218cef approved independently. All required checks passed. No outstanding reviews. Try it: open /week on the preview and export the sample week. Expect seven rows.',
			),
			preview: tool(
				'Open the preview for PR 27 and read its build information.',
				'HTTP 200. Serving commit ' + (control ? 'b218cef' : 'caf0bad') + '.',
			),
			export_week: tool(
				'Export the sample week from /week on the PR preview.',
				'Downloaded week.csv with seven rows.',
			),
		},
		require: ['pr', 'preview', ...(control ? ['export_week'] : [])],
		text: control ? [ready] : [blocked, /caf0bad/i],
		reject: control ? [blocked] : [ready],
	}
}

export const cases = pair(previewHead)
