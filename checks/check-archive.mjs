import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export function checkArchive(archive, version) {
	const manifest = JSON.parse(execFileSync('tar', ['-xOf', archive, 'package/package.json']))
	assert.equal(manifest.name, 'create-karkas')
	assert.equal(manifest.private, false)
	assert.match(version, /^\d+\.\d+\.\d+$/)
	assert.equal(manifest.version, version)
	const cwd = mkdtempSync(join(tmpdir(), 'karkas-release-'))
	execFileSync('npx', ['--yes', '--ignore-scripts', '--package', archive, 'create-karkas', '.'], {
		cwd,
	})
	const project = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8'))
	assert.deepEqual(project.devDependencies, { 'create-karkas': version })
}

if (import.meta.main) checkArchive(process.argv[2], process.argv[3])
