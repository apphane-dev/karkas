import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'
import { parse } from 'yaml'

const workflow = parse(readFileSync('.github/workflows/release.yml', 'utf8'))
const plan = workflow.jobs.plan.steps.find((step) => step.id === 'version').run

test('a skill change needs its own release decision and the release PR stages the next version', () => {
	const cwd = mkdtempSync(join(tmpdir(), 'karkas-version-'))
	const file = (name) => join(cwd, name)
	const write = (name, value) => writeFileSync(file(name), value)
	const run = (cmd, ...args) => execFileSync(cmd, args, { cwd, encoding: 'utf8' }).trim()
	const commit = () => {
		run('git', 'add', '.')
		run(
			'git',
			'-c',
			'user.name=Test',
			'-c',
			'user.email=test@example.org',
			'commit',
			'--no-gpg-sign',
			'-m',
			'Change',
		)
		return run('git', 'rev-parse', 'HEAD')
	}
	for (const dir of ['cli', 'skills', 'site', '.changeset']) mkdirSync(file(dir))
	for (const path of [
		'.changeset/config.json',
		'.config/mise/conf.d/_config.toml',
		'.config/mise/conf.d/tasks-build.toml',
		'cli/check-changeset.mjs',
		'pnpm-workspace.yaml',
		'package.json',
		'site/package.json',
		'skills/onboard-project/references/project/.oxfmtrc.json',
	])
		cpSync(path, file(path))
	write('.gitignore', 'node_modules\n.var\n')
	symlinkSync(resolve('node_modules'), file('node_modules'), 'dir')
	write('cli/package.json', '{"name":"create-karkas","private":true,"version":"0.2.0"}')
	write('cli/CHANGELOG.md', '# create-karkas\n\n## 0.2.0\n')
	write('.changeset/fix.md', '---\n"create-karkas": patch\n---\n\nFix setup.\n')
	run('git', 'init', '-q', '-b', 'main')
	const base = commit()
	write('skills/SKILL.md', 'Check the destination.')
	commit()
	const check = () =>
		spawnSync(process.execPath, ['cli/check-changeset.mjs', base], { cwd, encoding: 'utf8' })
	const missing = check()
	assert.equal(missing.status, 1)
	assert.match(missing.stderr, /changeset add/)
	write(
		'.changeset/new.md',
		'---\n"create-karkas": minor\n---\n\nCheck the destination.\n\nChoose an empty directory.\n',
	)
	const merged = commit()
	assert.equal(check().status, 0)
	run('mise', 'run', '--no-deps', '--skip-tools', 'release:version')
	run(
		'nub',
		'exec',
		'vp',
		'fmt',
		'--check',
		'-c',
		'skills/onboard-project/references/project/.oxfmtrc.json',
		'cli/CHANGELOG.md',
	)
	const release = commit()
	assert.match(
		readFileSync(file('cli/CHANGELOG.md'), 'utf8'),
		/## 0\.3\.0\n[\s\S]*Check the destination\.[\s\S]*Fix setup\./,
	)
	const dispatch = (event, before, version) => {
		write('output', '')
		const result = spawnSync('bash', ['-eo', 'pipefail', '-c', plan], {
			cwd,
			encoding: 'utf8',
			env: {
				...process.env,
				GITHUB_EVENT_NAME: event,
				BEFORE: before,
				REQUESTED: version,
				GITHUB_OUTPUT: file('output'),
			},
		})
		return [result.status, readFileSync(file('output'), 'utf8').trim()]
	}
	assert.deepEqual(dispatch('push', release), [0, ''])
	assert.deepEqual(dispatch('push', merged), [0, 'version=0.3.0'])
	assert.deepEqual(dispatch('workflow_dispatch', '', '0.2.0'), [1, ''])
	assert.deepEqual(dispatch('workflow_dispatch', '', '0.3.0'), [0, 'version=0.3.0'])
})
