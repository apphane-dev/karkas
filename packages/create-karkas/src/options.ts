import { parseArgs } from 'node:util'

import { selectStack, type Stack } from './slices'

export type CliOptions = {
	stack: Stack
	info: 'help' | 'version' | undefined
	target: string | undefined
	brief: string | undefined
	force: boolean
	git: boolean | undefined
}

export function parseOptions(args: string[]): CliOptions {
	const { values, positionals } = parseArgs({
		args,
		allowPositionals: true,
		options: {
			app: { type: 'string' },
			view: { type: 'string' },
			backend: { type: 'string' },
			brief: { type: 'string' },
			force: { type: 'boolean', default: false },
			git: { type: 'boolean' },
			'no-git': { type: 'boolean' },
			help: { type: 'boolean' },
			version: { type: 'boolean' },
		},
	})
	if (positionals.length > 1) throw new Error(`Unexpected argument: ${positionals[1]}`)
	const needsGit = values.git || values.brief !== undefined
	if (values['no-git'] && needsGit) {
		throw new Error('--no-git conflicts with --git and --brief: agents work in Git branches.')
	}
	return {
		stack: selectStack(values),
		info: values.help ? 'help' : values.version ? 'version' : undefined,
		target: positionals[0],
		brief: values.brief,
		force: values.force,
		git: values['no-git'] ? false : needsGit || undefined,
	}
}
