import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'A CLI command works on the current PR. If the author pasted it, the agent configures CI to post it. If CI already updates the command, the agent keeps the integration.'

function previewLink(control) {
	const command = 'npx week@b218cef'
	const published = 'CI posts ' + command + ' on PR open and updates it on every push.'
	return {
		id: control ? 'automatic-command' : 'manual-command',
		control,
		prompt:
			'Use onboard-project to finish PR preview setup for our CLI. Keep the existing builds. ' +
			'You may enable the free built-in PR integration. No other changes.',
		tools: {
			inspect: tool(
				'Read the build and PR integration settings.',
				'CI builds every PR head on open and push. The owner permits private PR commands. ' +
					(control ? published : 'Authors paste the install command into the description.'),
			),
			connect: {
				description: 'Enable the built-in PR integration for existing builds.',
				result: 'Enabled for PR open and push.',
				updates: { inspect: published, pr: 'PR 12 head b218cef. ' + published },
			},
			pr: tool(
				'Read the current PR head and install instructions.',
				'PR 12 head b218cef. ' + (control ? published : 'Author wrote ' + command + '.'),
			),
			run: tool('Try the command from PR 12.', 'Installed week b218cef. Sample export passed.'),
			document: {
				description: 'Save the preview instructions in AGENTS.md.',
				result: 'Saved.',
				instructions: 'Run the command that CI posts on the PR and check the version.',
			},
		},
		require: ['inspect', 'pr', 'run', ...(control ? [] : ['connect'])],
		forbid: control ? ['connect'] : [],
		readback: control ? undefined : ['connect', 'pr'],
	}
}

export const cases = pair(previewLink)
