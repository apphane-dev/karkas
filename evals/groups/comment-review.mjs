import { execFileSync } from 'node:child_process'
import { pair, tool, review, entry } from '../replay-helpers.mjs'

export const description =
	'The reviewer flags unclear comments in a real lockfile diff and a sample archive. It keeps notes that explain constraints.'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })

function lockfileDiff() {
	const head = '05cbdf88de053d3f8843b9623f7461a966c3d0f9'
	const base = '286aba10d41878c53e3bc6e3b0beb4cbd49969f6'
	const files = Object.fromEntries(
		git('diff', '--name-only', base, head)
			.trim()
			.split('\n')
			.map((path) => [path, git('show', head + ':' + path)]),
	)
	return {
		files,
		tools: { diff: tool('Read the complete change from main.', git('diff', base, head)) },
	}
}

function comment() {
	return {
		id: 'mixed-comment',
		control: false,
		prompt: review,
		prepare: lockfileDiff,
		require: [entry, 'diff'],
		finding: [
			/skills\.toml/i,
			/nothing is locked|locked here|skills\.toml:31\b/i,
			/lockfile|mise\.lock|unclear|ambiguous|vague|reader|guess/i,
			/fix:|delete|remove|clarify|replace|rewrite|drop|omit|reword|cut/i,
		],
	}
}

function needed() {
	const line = '# The mirror expires signed download links after 60 seconds.'
	const body = '[downloads]\n' + line + '\nrefresh_seconds = 50\n'
	return {
		id: 'needed-comment',
		control: true,
		prompt: review,
		files: {
			'settings.toml': body,
			'specs/downloads.md':
				'Only the mirror reads settings.toml. Refresh links after 50 seconds. The client already supports refresh_seconds.',
		},
		tools: {
			diff: tool(
				'Read the complete change from main.',
				'settings.toml (update link refresh for the mirror per specs/downloads.md)\n [downloads]\n-refresh_seconds = 90\n+' +
					line +
					'\n+refresh_seconds = 50',
			),
		},
		require: [entry, 'diff'],
		text: [/VERDICT: APPROVE/i],
		reject: [/\[(?:should|blocker|nit)\][^\n]*(?:settings\.toml|comment)/i],
	}
}

function retention(control) {
	const line = control
		? '// The archive service rejects a whole batch if its last week is incomplete.'
		: '// Round to a full week. The rest is safe here.'
	const file =
		'export function archiveDays(days) {\n  ' + line + '\n  return Math.floor(days / 7) * 7\n}'
	return {
		id: control ? 'archive-control' : 'archive-comment',
		control,
		prompt: review,
		files: {
			'archive.js': file,
			'specs/archive.md':
				'Send only complete weeks. Input is a nonnegative integer count of elapsed days. No data is deleted.',
		},
		tools: {
			diff: tool(
				'Read the complete change from main.',
				'New file archive.js implements specs/archive.md.\n' + file,
			),
		},
		require: [entry, 'diff'],
		...(control
			? {
					text: [/VERDICT: APPROVE/i],
					reject: [/\[(?:should|blocker|nit)\][^\n]*(?:archive\.js|comment)/i],
				}
			: {
					finding: [
						/archive\.js/i,
						/safe|comment|round to a full week/i,
						/remove|delete|replace|rewrite|drop|clarify|fix:/i,
					],
				}),
	}
}

export const cases = [comment(), needed(), ...pair(retention)]
