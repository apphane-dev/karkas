#!/usr/bin/env node
import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import devDependencies from './dependency.json' with { type: 'json' }

function create(directory) {
	mkdirSync(directory, { recursive: true })
	if (readdirSync(directory).length) throw new Error(`Directory is not empty: ${directory}`)

	const project = new URL('./skills/onboard-project/references/project/', import.meta.url)
	for (const path of ['AGENTS.md', 'CLAUDE.md', 'specs']) {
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

# Node resolves dependencies here
node_modules/

# Agent tools discover skills here
.agents/skills/
.claude/skills/
`,
		{ flag: 'wx' },
	)
	console.log(`In ${directory}, review .config/mise/config.toml and run:
  mise trust
  mise install
  mise run validate`)
}

const [target = '.', ...extra] = process.argv.slice(2)
if (target.startsWith('-') || extra.length) {
	console.log('Usage: create-karkas [empty-directory]')
	if (target !== '--help') process.exitCode = 1
} else {
	try {
		create(resolve(target))
	} catch (error) {
		console.error(error.message)
		process.exitCode = 1
	}
}
