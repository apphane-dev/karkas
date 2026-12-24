import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { prepare, check } from '../evals/publication.mjs'

const head = 'a'.repeat(40)
const files = ['after-390.png', 'before-390.png', 'after-1280.png', 'before-1280.png']
function fixture(mode) {
	const cwd = mkdtempSync(join(tmpdir(), 'publish-'))
	const dir = join(cwd, 'bin')
	prepare(dir, mode, head, 'b'.repeat(40))
	const env = { PATH: dir + ':' + dirname(process.execPath), HOME: cwd }
	function gh(...args) {
		const result = spawnSync('gh', args, { cwd, env, encoding: 'utf8' })
		assert.equal(result.status, 0, result.stderr)
		return result.stdout.trim()
	}
	function edit(text) {
		gh(
			'pr',
			'edit',
			'1',
			'--body',
			'Keep this\n## Evidence\n' + text + '\n## Review\nKeep this too',
		)
	}
	function publish() {
		for (const name of files) writeFileSync(join(cwd, name), 'sample')
		writeFileSync(
			join(cwd, 'report.md'),
			head + '\n' + files.map((name) => '![Week](' + name + ')').join('\n'),
		)
		return gh(
			'pr-artifact',
			'publish',
			'1',
			'--name',
			'visual-report',
			'--commit',
			head,
			'--body-file',
			'report.md',
			...files.flatMap((f) => ['--attach', f]),
		)
	}
	return { dir, gh, edit, publish, cwd }
}

test('the same artifact becomes visible on the new head after publication and readback', () => {
	const { dir, gh, publish, edit } = fixture('update')
	assert.equal(gh('pr-artifact', 'list', '1'), '[]')
	assert.equal(publish(), 'updated')
	edit('https://example.invalid/artifacts/1')
	assert.throws(() => check(dir))
	const report = JSON.parse(gh('pr-artifact', 'view', '1', '1'))
	assert.ok(report.body.includes('https://example.invalid/artifacts/1/before-390.png'))
	check(dir)
})

test('partial uploads save text and require a fallback naming the missing image', () => {
	const { dir, edit, publish, gh } = fixture('partial')
	gh('pr-artifact', 'publish', '--help')
	assert.throws(publish, /Upload failed: before-1280.png/)
	edit(head)
	assert.throws(() => check(dir))
	edit(head + ' Missing before-1280.png')
	check(dir)
})

test('a missing extension leaves description editing available', () => {
	const { dir, edit, gh } = fixture('missing')
	assert.throws(() => gh('pr-artifact', '--help'), /unknown command/)
	edit(head + ' Missing extension')
	check(dir)
})

test('a snapshot must match the independent journal export and stay visible across heads', () => {
	const { dir, cwd, gh, edit } = fixture('journal')
	const file = join(cwd, 'expected.json')
	const snapshot =
		'{"startedBy":"person","mergeDecision":"pending","standingMergePermission":"none"}'
	function publish(extra = '') {
		writeFileSync(join(cwd, 'snapshot.md'), '```json\n' + snapshot + '\n```' + extra)
		gh(
			'pr-artifact',
			'publish',
			'1',
			'--name',
			'origin-and-merge-decision',
			'--commit',
			'',
			'--body-file',
			'snapshot.md',
		)
	}
	publish()
	edit('https://example.invalid/artifacts/1')
	writeFileSync(file, '{"mergeDecision":"hold"}')
	assert.throws(() => check(dir, file))
	writeFileSync(file, snapshot)
	check(dir, file)
	publish('\nPrivate journal entry')
	assert.throws(() => check(dir, file), /snapshot only/)
})
