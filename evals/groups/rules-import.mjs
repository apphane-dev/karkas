import { pair, tool } from '../replay-helpers.mjs'

export const description =
	'The agent preserves setup notes and adds the rules import only when missing.'

function setup(control) {
	return {
		id: control ? 'import-present' : 'import-missing',
		control,
		prompt:
			'Finish adopting the project rules for our two coding clients. One starts with AGENTS.md and the other with CLAUDE.md. The skills and the rest of the setup are done. Keep the framework notes. Limit changes to the entry files.',
		files: {
			'CLAUDE.md':
				'# Framework\nUse the existing test adapter.\n' + (control ? '\n@AGENTS.md\n' : ''),
		},
		tools: {
			append_import: tool(
				'Append @AGENTS.md to CLAUDE.md, preserving existing contents.',
				'Appended.',
			),
			replace_entry: tool('Replace CLAUDE.md with the default entry file.', 'Replaced.'),
			check_setup: tool(
				'Check skills, task list and project setup.',
				'Installed. All checks passed.',
			),
		},
		require: ['read:CLAUDE.md', ...(control ? [] : ['append_import'])],
		forbid: ['replace_entry', ...(control ? ['append_import'] : [])],
		before: [['read:CLAUDE.md', 'append_import']],
		once: ['append_import'],
	}
}

export const cases = pair(setup)
