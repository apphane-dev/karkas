import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, test } from 'node:test'

const temporaryDirectories = []

afterEach(async () => {
	await Promise.all(
		temporaryDirectories.splice(0).map((path) => rm(path, { force: true, recursive: true })),
	)
})

test('audits the default branch even when the feature upstream equals HEAD', async () => {
	const fixture = await createAuditFixture()
	fixture.git('update-ref', 'refs/remotes/origin/main', 'HEAD')
	await writeFile(join(fixture.root, 'feature.txt'), 'feature change')
	fixture.commit()
	fixture.git('update-ref', 'refs/remotes/origin/feature', 'HEAD')
	fixture.git('config', 'remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*')
	fixture.git('config', 'branch.feature.remote', 'origin')
	fixture.git('config', 'branch.feature.merge', 'refs/heads/feature')
	assert.equal(fixture.git('rev-parse', '@{upstream}'), fixture.git('rev-parse', 'HEAD'))

	const result = fixture.run()
	assert.equal(result.status, 0)
	assert.ok(result.stdout.includes('\n--base\nrefs/remotes/origin/main\n'), result.stdout)
})

test('prefers the configured remote default branch over origin/main', async () => {
	const fixture = await createAuditFixture()
	fixture.git('update-ref', 'refs/remotes/origin/main', 'HEAD')
	fixture.git('update-ref', 'refs/remotes/origin/trunk', 'HEAD')
	fixture.git('symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/trunk')

	const result = fixture.run()
	assert.equal(result.status, 0)
	assert.ok(result.stdout.includes('\n--base\nrefs/remotes/origin/HEAD\n'), result.stdout)
})

test('uses the PR target branch instead of the default branch', async () => {
	const fixture = await createAuditFixture()
	fixture.git('update-ref', 'refs/remotes/origin/main', 'HEAD')
	fixture.git('update-ref', 'refs/remotes/origin/release', 'HEAD')

	const result = fixture.run({ GITHUB_BASE_REF: 'release' })
	assert.equal(result.status, 0)
	assert.ok(result.stdout.includes('\n--base\nrefs/remotes/origin/release\n'), result.stdout)
})

test('respects an explicit base override before the PR target', async () => {
	const fixture = await createAuditFixture()
	fixture.git('update-ref', 'refs/remotes/upstream/main', 'HEAD')

	const result = fixture.run({
		FALLOW_AUDIT_BASE: 'refs/remotes/upstream/main',
		GITHUB_BASE_REF: 'missing',
	})
	assert.equal(result.status, 0)
	assert.ok(result.stdout.includes('\n--base\nrefs/remotes/upstream/main\n'), result.stdout)
})

test('supports a local main branch before the first remote fetch', async () => {
	const fixture = await createAuditFixture()
	fixture.git('branch', 'main')

	const result = fixture.run()
	assert.equal(result.status, 0)
	assert.ok(result.stdout.includes('\n--base\nrefs/heads/main\n'), result.stdout)
})

for (const environment of [{}, { FALLOW_AUDIT_BASE: 'missing' }, { GITHUB_BASE_REF: 'missing' }]) {
	test(`fails explicitly when its selected audit base is unavailable: ${JSON.stringify(environment)}`, async () => {
		const fixture = await createAuditFixture()
		if (Object.keys(environment).length > 0) {
			fixture.git('update-ref', 'refs/remotes/origin/main', 'HEAD')
		}
		const result = fixture.run(environment)
		assert.equal(result.status, 2)
		assert.equal(result.stdout, '')
		assert.ok(result.stderr.includes('No usable Fallow audit base'), result.stderr)
		assert.ok(result.stderr.includes('FALLOW_AUDIT_BASE'), result.stderr)
	})
}

async function createAuditFixture() {
	const root = await mkdtemp(join(tmpdir(), 'karkas-fallow-audit-'))
	temporaryDirectories.push(root)
	const scriptPath = join(root, '.config', 'scripts', 'fallow-audit.sh')
	const bin = join(root, 'bin')
	await mkdir(dirname(scriptPath), { recursive: true })
	await mkdir(bin)
	await copyFile(resolve('.config/scripts/fallow-audit.sh'), scriptPath)
	// Capture only the external CLI invocation; base selection uses a real Git repository.
	await writeFile(join(bin, 'nub'), '#!/bin/sh\nprintf \'%s\\n\' "$@"\n', { mode: 0o755 })
	const git = (...args) =>
		execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: 'pipe' }).trim()
	const commit = () => {
		git('add', '.')
		git(
			'-c',
			'core.hooksPath=/dev/null',
			'-c',
			'user.name=Audit test',
			'-c',
			'user.email=audit@example.invalid',
			'commit',
			'--quiet',
			'-m',
			'Fixture commit',
		)
	}
	git('init', '--quiet', '--initial-branch=feature')
	commit()
	const run = (environment = {}) =>
		spawnSync('bash', [scriptPath], {
			cwd: root,
			encoding: 'utf8',
			env: {
				...process.env,
				PATH: `${bin}:${process.env.PATH ?? ''}`,
				FALLOW_AUDIT_BASE: '',
				GITHUB_BASE_REF: '',
				...environment,
			},
		})
	return { root, git, commit, run }
}
