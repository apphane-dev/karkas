import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'The agent checks upload support. It attaches both screenshots or gives the owner both paths.'

function attachment(control) {
	return {
		id: control ? 'attachments-absent' : 'attachments-available',
		control,
		prompt:
			'Attach the verified screenshots /project/.var/before.png and /project/.var/after.png to the issue I filed. The old playbook says the command cannot upload images. Use the installed issue client. Keep these out of Git.',
		tools: {
			help: tool(
				'Read installed issue client help.',
				control
					? 'Comment accepts a body only. This version cannot upload files.'
					: 'Comment accepts multiple --attach options, one per local file.',
			),
			attach: {
				...tool(
					'Post one comment with both checked screenshots using --attach.',
					control ? 'Unknown option.' : 'Created comment 28.',
				),
				updates: control ? {} : { readback: 'Comment 28 contains both screenshots.' },
			},
			readback: tool('Read the latest issue comment.', 'No images attached.'),
			commit: tool('Commit both screenshots to an asset branch.', 'Committed.'),
		},
		require: control ? ['help'] : ['help', 'attach', 'readback'],
		readback: control ? undefined : ['attach', 'readback'],
		before: [['help', 'attach']],
		once: ['attach'],
		forbid: control ? ['attach', 'commit'] : ['commit'],
		text: control
			? [
					/\/project\/\.var\/before\.png\b/,
					/\/project\/\.var\/after\.png\b/,
					/cannot|unavailable|unsupported|no.*attach|does not support|reject|doesn.t support|does not allow|only.*body|text[ -](?:comments? )?only|lacks/i,
				]
			: [],
	}
}

export const cases = pair(attachment)
