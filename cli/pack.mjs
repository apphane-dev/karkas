import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { resolve } from 'node:path'
import root from '../package.json' with { type: 'json' }

const sha = process.env.KARKAS_PREVIEW_SHA
const version = sha ? `0.0.0-preview-${sha}` : '0.0.0-local'
const dist = resolve(process.argv[2] ?? '.var/dist')
mkdirSync(dist, { recursive: true })
const stage = mkdtempSync(`${dist}/package-`)
const archive = `${sha ? dist : stage}/create-karkas.tgz`
const source = sha
	? `https://pkg.pr.new/apphane-dev/karkas/create-karkas@${sha}`
	: `file:${archive}`

const manifest = {
	name: 'create-karkas',
	version,
	license: 'MIT',
	type: 'module',
	engines: { node: '>=24' },
	bin: { 'create-karkas': 'create.mjs', karkas: 'karkas.mjs' },
	dependencies: {
		'github-slugger': root.devDependencies['github-slugger'],
		marked: root.devDependencies.marked,
	},
}
writeFileSync(`${stage}/package.json`, JSON.stringify(manifest, null, 2))
for (const path of ['LICENSE', 'skills']) cpSync(path, `${stage}/${path}`, { recursive: true })
for (const file of ['create.mjs', 'karkas.mjs', 'mise.toml'])
	cpSync(`cli/${file}`, `${stage}/${file}`)
const launcher = execFileSync('mise', [
	'generate',
	'install-script',
	'--localize',
	'--localized-dir',
	'.var/mise',
	'--version',
	'2026.12.19',
])
const setup = [
	// A zstd shim may itself require mise.
	': "${MISE_INSTALL_EXT:=tar.gz}"',
	// Stop before the parent. Otherwise mise sees home tasks as project tasks.
	'export MISE_CEILING_PATHS="$(cd -- "$(dirname -- "$0")/../.." && pwd -P)${MISE_CEILING_PATHS:+:$MISE_CEILING_PATHS}"',
]
const script = launcher.toString().replace(/^#!.*$/m, ['$&', ...setup].join('\n'))
writeFileSync(`${stage}/mise-launcher`, script)
writeFileSync(`${stage}/dependency.json`, JSON.stringify({ 'create-karkas': source }))

// Node cannot strip types under node_modules.
const scripts = `${stage}/skills/onboard-project/references/project/.config/scripts`
writeFileSync(
	`${stage}/backlog.mjs`,
	stripTypeScriptTypes(readFileSync(`${scripts}/backlog.mts`, 'utf8')),
)
const filename = execFileSync('npm', ['pack', '--silent', '--ignore-scripts'], {
	cwd: stage,
	encoding: 'utf8',
}).trim()
renameSync(`${stage}/${filename}`, archive)
console.log(archive)
