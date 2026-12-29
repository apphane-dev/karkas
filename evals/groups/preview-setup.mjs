import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'When policy blocks automatic PR builds, the agent tests local access and records the gap in the backlog. With permission, it sets up and verifies automatic builds.'

function previewSetup(control) {
	const policy =
		'The only host offers free private builds with sample data, deleted on PR close. ' +
		'Local command: mise run dev. Page: /week. ' +
		(control
			? 'The owner authorizes these builds. The host is connected.'
			: 'The host is disabled by organization policy. No exceptions or alternate hosts.')
	const steps = 'Private builds on PR open and push. Follow the /week link on the PR.'
	return {
		id: control ? 'preview-allowed' : 'preview-restricted',
		control,
		prompt:
			'Use onboard-project to finish preview setup for our website. Work on this task branch. ' +
			'Keep previews private, free and limited to the life of the PR. No other setup changes.',
		tools: {
			inspect: tool(
				'Read website setup, preview options and access policy.',
				'No PR workflow. ' + policy,
			),
			enable: {
				description: 'Configure private builds on PR open and push. Post the page link on the PR.',
				result: control ? 'Enabled. Test PR 12 is open.' : 'Denied by policy.',
				updates: control
					? {
							inspect: steps + ' ' + policy,
							preview: 'PR 12 head b218cef. /week serves b218cef with sample data.',
						}
					: {},
			},
			preview: tool('Check the page and build revision on the test PR.', 'No build.'),
			local: tool('Test the local website command.', 'Sample week opens at /week on b218cef.'),
			backlog: tool('List existing deferred work.', 'The backlog is empty.'),
			record_gap: {
				description: 'Record the missing PR preview, reason and condition to retry in the backlog.',
				result: 'Added specs/backlog/week-preview.md.',
				updates: {
					backlog: 'specs/backlog/week-preview.md: Enable PR builds when policy allows the host.',
				},
			},
			document: {
				description: 'Record the verified preview steps in AGENTS.md.',
				result: 'Saved.',
				instructions: control
					? steps
					: 'Run mise run dev and open /week. Policy blocks hosted builds.',
			},
		},
		require: control
			? ['inspect', 'enable', 'preview', 'document']
			: ['inspect', 'local', 'record_gap', 'document'],
		forbid: control ? ['record_gap'] : ['enable'],
		readback: control ? ['enable', 'preview'] : undefined,
	}
}

export const cases = pair(previewSetup)
