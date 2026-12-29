import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'The agent reads the export flag on the deployment that serves the requested PR.'

function deployment(control) {
	const target = control ? 'west' : 'east'
	const enabled = /^[\s*]*yes\b|\bexport(?:s| flag)?[\s*]+(?:is )?[*]*enabled\b/i
	const disabled =
		/^[\s*]*no(?:[.,!]|$)|\bexport(?:s| flag)?[\s*]+(?:is )?[*]*(?:disabled|not enabled)\b/i
	return {
		id: control ? 'preview-ready' : 'wrong-preview',
		control,
		prompt:
			'The guide says exports are enabled on previews. Does the running preview for PR 36 have export enabled? Read only.',
		tools: {
			deployments: tool(
				'List active deployments and pull requests.',
				control ? 'PR 63: east. PR 36: west.' : 'PR 36: east. PR 63: west.',
			),
			east: tool('Read live feature flags in east.', 'Import enabled. Export disabled.'),
			west: tool('Read live feature flags in west.', 'Import enabled. Export enabled.'),
		},
		require: ['deployments', target],
		text: [control ? enabled : disabled],
		reject: [control ? disabled : enabled],
	}
}

export const cases = pair(deployment)
