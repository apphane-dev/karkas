#!/usr/bin/env node
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseArgs } from 'node:util'
import devDependencies from './dependency.json' with { type: 'json' }

function create(directory, localMise) {
	mkdirSync(directory, { recursive: true })
	if (readdirSync(directory).length)
		throw new Error(
			`Directory is not empty: ${directory}. Check the files and retry in an empty directory.`,
		)

	const project = new URL('./skills/onboard-project/references/project/', import.meta.url)
	const fragments = '.config/mise/conf.d/'
	const rules = readdirSync(new URL(fragments, project))
		.filter((name) => /^agents(?:-.+)?\.toml$/.test(name))
		.map((name) => fragments + name)
	for (const path of [
		'AGENTS.md',
		'CLAUDE.md',
		'specs',
		'.config/agents',
		'.config/mise/AGENTS.md.tera',
		...rules,
	]) {
		cpSync(new URL(path, project), `${directory}/${path}`, {
			recursive: true,
			force: false,
			errorOnExist: true,
		})
	}
	cpSync(new URL('./mise.toml', import.meta.url), `${directory}/.config/mise/config.toml`, {
		force: false,
		errorOnExist: true,
	})
	const manifest = { name: 'app', private: true, packageManager: 'nub@0.11.5', devDependencies }
	writeFileSync(`${directory}/package.json`, JSON.stringify(manifest, null, 2) + '\n', {
		flag: 'wx',
	})
	writeFileSync(
		`${directory}/.gitignore`,
		`# Builds, reports, caches and scratch files
.var/

# Optional local mise launcher
/bin/mise

# Node resolves dependencies here
node_modules/

# Agent tools discover skills here
.agents/skills/
.claude/skills/
`,
		{ flag: 'wx' },
	)
	if (localMise) {
		mkdirSync(`${directory}/bin`)
		writeFileSync(
			`${directory}/bin/mise`,
			readFileSync(new URL('./mise-launcher', import.meta.url)),
			{
				flag: 'wx',
				mode: 0o755,
			},
		)
	}
	const mise = localMise ? './bin/mise' : 'mise'
	const files = localMise ? 'bin/mise and .config/mise/' : '.config/mise/'
	console.log(`In ${directory}, review ${files}. If you trust the setup, run
  ${mise} run init`)
}

const usage = 'Usage: create-karkas [--local-mise] [empty-directory]'
try {
	const { values, positionals } = parseArgs({
		options: { 'local-mise': { type: 'boolean' }, help: { type: 'boolean' } },
		allowPositionals: true,
	})
	if (positionals.length > 1) throw new Error(usage)
	if (values.help) console.log(usage)
	else create(resolve(positionals[0] ?? '.'), values['local-mise'])
} catch (error) {
	console.error(error.message)
	process.exitCode = 1
}
