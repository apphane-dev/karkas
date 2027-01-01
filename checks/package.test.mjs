import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	readdirSync,
	realpathSync,
	renameSync,
	writeFileSync,
} from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import metadata from '../cli/package.json' with { type: 'json' }
import { checkArchive } from './check-archive.mjs'

const dist = mkdtempSync(join(tmpdir(), 'karkas-dist-'))
const pack = (sha, ...flags) =>
	execFileSync(process.execPath, ['cli/pack.mjs', ...flags, dist], {
		env: { ...process.env, KARKAS_PREVIEW_SHA: sha },
		encoding: 'utf8',
	}).trim()
const read = (file) => JSON.parse(readFileSync(file, 'utf8'))

test('the checked-in Karkas instructions match the active modules', () => {
	assert.equal(
		execFileSync('mise', ['dot', 'diff', join(process.cwd(), 'AGENTS.md')], { encoding: 'utf8' }),
		'',
	)
})

test('the release pins the generated project to the published package version', () => {
	checkArchive(pack('', '--release'), metadata.version)
})

test('the preview installs the same revision that created the project', () => {
	pack('1234567890abcdef1234567890abcdef12345678')
	const archive = join(dist, 'create-karkas.tgz')
	const source = execFileSync('tar', ['-xOf', archive, 'package/dependency.json'])
	assert.deepEqual(JSON.parse(source), {
		'create-karkas':
			'https://pkg.pr.new/apphane-dev/karkas/create-karkas@1234567890abcdef1234567890abcdef12345678',
	})
})

function localProject() {
	const home = mkdtempSync(join(dist, 'local-home-'))
	const cwd = mkdtempSync(join(home, 'karkas local-'))
	const env = {
		...process.env,
		HOME: home,
		// Exercise the launcher without downloading a second mise binary.
		MISE_INSTALL_PATH: execFileSync('sh', ['-c', 'command -v mise'], { encoding: 'utf8' }).trim(),
	}
	const run = (command, ...args) => execFileSync(command, args, { cwd, env, encoding: 'utf8' })
	const output = run('npx', '--yes', '--package', pack(''), 'create-karkas', '--local-mise', '.')
	return { home, cwd, run, output }
}

test('the initializer ships the active rules and mise rebuilds them from project sources', () => {
	const { cwd, run } = localProject()
	const instructions = () => readFileSync(join(cwd, 'AGENTS.md'), 'utf8')
	const initial = instructions()
	assert.match(initial, /^## Interface$/m)
	run('./bin/mise', 'dot', 'apply', join(cwd, 'AGENTS.md'))
	assert.equal(instructions(), initial)

	const frontend = join(cwd, '.config/mise/conf.d/agents-frontend.toml')
	renameSync(frontend, join(cwd, 'disabled.toml'))
	const project = join(cwd, '.config/agents/project.md')
	const rules = readFileSync(project, 'utf8')
	writeFileSync(
		project,
		rules.replace('**Previews.**', '**Previews.** Check the PR head at /week.'),
	)
	run('./bin/mise', 'dot', 'apply', join(cwd, 'AGENTS.md'))
	assert.doesNotMatch(instructions(), /## Interface|agents\/frontend\.md/)
	assert.match(instructions(), /^## Process$/m)
	assert.match(instructions(), /Check the PR head at \/week\./)
	writeFileSync(
		project,
		rules.replace('**Previews.**', '**Previews.** Run mise run dev and open /week.'),
	)
	renameSync(join(cwd, 'disabled.toml'), frontend)
	run('./bin/mise', 'dot', 'apply', join(cwd, 'AGENTS.md'))
	assert.match(
		instructions(),
		/## Process[\s\S]+## Interface[\s\S]+Run mise run dev and open \/week\./,
	)
})

test('--local-mise isolates project tasks and requests gzip when a zstd shim is present', () => {
	const { home, cwd, run, output } = localProject()
	assert.match(output, /\.\/bin\/mise run init/)
	assert.equal(
		run('./bin/mise', 'cache', 'path').trim(),
		join(realpathSync(cwd), '.var/mise/cache'),
	)
	run('git', 'init', '-q')
	assert.equal(run('git', 'check-ignore', 'bin/mise'), 'bin/mise\n')

	// With a private config directory, mise can mistake home tasks for project tasks.
	const tasks = join(home, '.config/mise/tasks')
	mkdirSync(tasks, { recursive: true })
	writeFileSync(join(tasks, 'personal'), '#!/bin/sh\n#MISE description="{{env.HOME}}"\n', {
		mode: 0o755,
	})
	const names = JSON.parse(run('./bin/mise', 'tasks', 'ls', '--json')).map((task) => task.name)
	assert.ok(names.includes('backlog'))
	assert.ok(!names.includes('personal'))

	// A zstd shim may itself require mise. Capture the request before extraction.
	writeFileSync(join(cwd, 'zstd'), '#!/bin/sh\nexit 88\n', { mode: 0o755 })
	writeFileSync(join(cwd, 'curl'), '#!/bin/sh\necho "$@" > request\n', { mode: 0o755 })
	spawnSync('./bin/mise', ['--version'], {
		cwd,
		env: { HOME: cwd, TMPDIR: cwd, PATH: `${cwd}:/usr/bin:/bin` },
	})
	assert.match(readFileSync(join(cwd, 'request'), 'utf8'), /\.tar\.gz\s*$/)
})

test('the packed initializer and project CLI work outside the checkout', () => {
	const archive = pack('')
	const cwd = mkdtempSync(join(tmpdir(), 'karkas-'))
	const env = {
		...process.env,
		HOME: mkdtempSync(join(dist, 'home-')),
		MISE_DATA_DIR:
			process.env.MISE_DATA_DIR ??
			join(process.env.XDG_DATA_HOME ?? join(homedir(), '.local/share'), 'mise'),
		MISE_STATE_DIR: join(dist, 'state'),
		MISE_CONFIG_DIR: join(dist, 'config'),
	}
	const run = (command, ...args) => execFileSync(command, args, { cwd, env, encoding: 'utf8' })
	run('npx', '--yes', '--package', archive, 'create-karkas', '.')
	assert.deepEqual(read(join(cwd, 'package.json')).devDependencies, {
		'create-karkas': `file:${archive}`,
	})
	assert.notEqual(pack(''), archive)
	assert.equal(
		run('mise', 'run', 'init'),
		'Checked 2 specs. Scenarios: 0. Glossary terms: 0.\nThe backlog is empty.\n',
	)
	assert.match(run('mise', 'config', 'ls'), /\.config\/mise\/config\.toml/)
	assert.match(run('mise', 'shell-alias', '--no-header'), /^mr +mise run --no-global$/m)
	mkdirSync(join(cwd, '.var/dist'), { recursive: true })
	writeFileSync(join(cwd, '.var/dist/output'), 'build')
	run('mise', 'run', 'clean')
	assert.equal(existsSync(join(cwd, '.var')), false)
	assert.equal(read(join(cwd, 'package.json')).name, 'app')
	assert.match(readFileSync(join(cwd, 'nub.lock'), 'utf8'), /create-karkas/)
	for (const dir of ['.agents', '.claude']) {
		assert.equal(
			realpathSync(join(cwd, dir, 'skills/onboard-project')),
			realpathSync(join(cwd, 'node_modules/create-karkas/skills/onboard-project')),
		)
	}
	// A nested shell can resolve a different mise from the one running the task.
	const mise = run('sh', '-c', 'command -v mise').trim()
	const shadow = mkdtempSync(join(dist, 'shadow-'))
	writeFileSync(join(shadow, 'mise'), '#!/bin/sh\nexit 88\n', { mode: 0o755 })
	env.PATH = `${shadow}:${env.PATH}`
	const link = join(cwd, '.agents/skills/design-change')
	renameSync(link, join(cwd, 'displaced-skill'))
	assert.equal(run(mise, 'run', 'backlog'), 'The backlog is empty.\n')
	assert.equal(
		realpathSync(link),
		realpathSync(join(cwd, 'node_modules/create-karkas/skills/design-change')),
	)
	writeFileSync(join(cwd, 'specs/backlog/task.md'), '# Missing fields\n')
	const check = spawnSync('node_modules/.bin/karkas', ['check', 'specs'], { cwd, encoding: 'utf8' })
	assert.equal(check.status, 1)
	assert.match(check.stderr, /task: expected front matter/)

	const existing = mkdtempSync(join(tmpdir(), 'karkas-existing-'))
	writeFileSync(join(existing, '.gitignore'), 'mine')
	const result = spawnSync('node_modules/.bin/create-karkas', [existing], { cwd, encoding: 'utf8' })
	assert.equal(result.status, 1)
	assert.match(result.stderr, /Directory is not empty/)
	assert.deepEqual(readdirSync(existing), ['.gitignore'])
	assert.equal(readFileSync(join(existing, '.gitignore'), 'utf8'), 'mine')
})
