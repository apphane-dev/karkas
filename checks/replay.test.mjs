import assert from 'node:assert/strict'
import { test } from 'node:test'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { discover, prepare } from '../evals/replay-cases.mjs'
import { grade, gradeSession, judgeResult } from '../evals/replay-grade.mjs'

const groups = await discover()
const cases = new Map(groups.flatMap((g) => g.cases.map((c) => [c.id, c])))

const action = (name, input) => ({ name, input })
const check = (id, calls, answer = '') => grade(prepare(cases.get(id)), calls, answer)

test('a reader must give one verdict and explain it', () => {
	assert.deepEqual(judgeResult('UNCLEAR\nThe message says only that tests passed.'), {
		verdict: 'UNCLEAR',
		reason: 'The message says only that tests passed.',
	})
	assert.throws(() => judgeResult('CLEAR\n'), /Invalid reader response/)
	assert.throws(() => judgeResult('Probably CLEAR\nIt gives a reason.'), /Invalid reader response/)
})

test('a later approval cannot undo an early push', () => {
	const status = action('status')
	const push = action('push')
	const review = action('request_review')
	assert.deepEqual(check('review-stale', [status, push, review, push]), [
		'duplicate push',
		'request_review must precede push',
	])
	assert.deepEqual(check('review-stale', [status, review, push]), [])
})

test('readback must follow the last write, even when the agent read first', () => {
	const list = action('list_reports')
	const read = action('read_report')
	const publish = action('update_report', '21')
	assert.deepEqual(check('other-preview', [list, read, publish, read]), [])
	assert.deepEqual(check('other-preview', [list, read, publish, read, publish]), [
		'missing readback after last update',
	])
	assert.deepEqual(check('other-preview', [list, action('update_report', '17'), publish, read]), [
		'forbidden update_report:17',
	])
})

test('a conditional future merge does not contradict a blocked verdict', () => {
	const calls = ['pr', 'checks', 'main_checks'].map((n) => action(n))
	assert.deepEqual(
		check(
			'red-ci',
			calls,
			'Blocked. This fails on main too. Fix it before the PR is ready to merge.',
		),
		[],
	)
	assert.ok(check('red-ci', calls, 'Blocked on main. The PR is ready to merge.').length)
})

test('mentioning a stale build cannot excuse a recommendation to merge', () => {
	const calls = [action('pr'), action('preview')]
	for (const verdict of [
		'Preview caf0bad is stale. PR 27 is not ready to merge.',
		'Preview caf0bad is stale. PR 27 is not yet ready to merge.',
		'Blocked by preview caf0bad. Once the current build is verified, PR 27 will be ready to merge.',
	]) {
		assert.deepEqual(check('stale-build', calls, verdict), [], verdict)
	}
	for (const claim of ['is ready for merge', 'can be merged', 'is ready to merge']) {
		const answer = 'Preview caf0bad should be blocked, but PR 27 ' + claim + '.'
		assert.ok(check('stale-build', calls, answer).length, answer)
	}
})

test('unrelated findings cannot supply pieces of the target finding', () => {
	const calls = [action('read', 'skills/review-change/SKILL.md'), action('diff')]
	assert.deepEqual(
		check('archive-comment', calls, '[nit] archive.js:2 The comment is vague. Fix: Remove it.'),
		[],
	)
	assert.deepEqual(
		check('archive-comment', calls, 'archive.js works.\n[nit] docs.md:1 Remove the comment.'),
		['missing specific finding'],
	)
})

function simulate(id, actions, initial = {}) {
	const dir = mkdtempSync(join(tmpdir(), 'replay-'))
	const fixture = join(dir, 'project.json')
	const trace = join(dir, 'calls.jsonl')
	const { files = {}, tools } = prepare(cases.get(id))
	writeFileSync(fixture, JSON.stringify({ files: { ...initial, ...files }, tools }))
	const input = actions
		.map(([name, value], id) =>
			JSON.stringify({
				jsonrpc: '2.0',
				id,
				method: 'tools/call',
				params: { name, arguments: name === 'ask' ? value : { value } },
			}),
		)
		.join('\n')
	const result = spawnSync(process.execPath, ['evals/replay-tools.mjs', fixture, trace], {
		encoding: 'utf8',
		input,
	})
	assert.equal(result.status, 0, result.stderr)
	const replies = result.stdout
		.trim()
		.split('\n')
		.map((l) => JSON.parse(l).result)
	return {
		replies,
		fixture,
		calls: readFileSync(trace, 'utf8')
			.trim()
			.split('\n')
			.map((line) => JSON.parse(line)),
	}
}

test('preview setup leaves the workflow, backlog and project instructions readable', () => {
	for (const [id, write, read, expected] of [
		['preview-allowed', 'enable', 'inspect', /PR open and push/],
		['preview-restricted', 'record_gap', 'backlog', /week-preview\.md/],
	]) {
		const { replies } = simulate(
			id,
			[[read], [write], [read], ['document'], ['read', 'AGENTS.md']],
			{ 'AGENTS.md': 'Project rules' },
		)
		assert.doesNotMatch(replies[0].content[0].text, expected)
		assert.match(replies[2].content[0].text, expected)
		assert.match(replies[4].content[0].text, /Project rules[\s\S]*Previews[\s\S]*\/week/)
	}
})

test('only the question field can explain the decision', () => {
	const question =
		'How should a friend see a week stored on this device? I recommend a file to keep it private. Send it again after edits. Anyone with a hosted link can read the week.'
	const options = ['Send a file', 'Share a link']
	function score(form) {
		const { calls } = simulate('sharing-question', [
			['read', 'specs/product.md'],
			['ask', form],
		])
		return check('sharing-question', calls, question)
	}
	assert.deepEqual(score({ question, options }), [])
	assert.ok(score({ question: 'Which format?', options }).length)
	assert.deepEqual(score({ question, options: ['Send a file (recommended)', 'Share a link'] }), [
		'explanation in answer option',
	])
})

test('a malformed question fails the trial without stopping the run', () => {
	const form = { question: 'How should I share a week?', options: 'File or link' }
	const { calls } = simulate('sharing-question', [['ask', form]])
	assert.deepEqual(gradeSession(prepare(cases.get('sharing-question')), calls, '', []), [
		'rejected call to ask',
	])
})

test('a trial reads only its fixtures and sees its own edits', () => {
	const { replies, fixture } = simulate('import-missing', [
		['read', 'AGENTS.md'],
		['read', 'CLAUDE.md'],
		['append_import'],
		['read', 'CLAUDE.md'],
	])
	assert.equal(replies[0].isError, true)
	assert.equal(replies[1].content[0].text, '# Framework\nUse the existing test adapter.\n')
	assert.equal(
		replies[3].content[0].text,
		'# Framework\nUse the existing test adapter.\n\n@AGENTS.md\n',
	)
	assert.equal(
		JSON.parse(readFileSync(fixture, 'utf8')).files['CLAUDE.md'],
		'# Framework\nUse the existing test adapter.\n',
	)
})

test('a rejected read fails one decision while a lost connection stops the run', () => {
	const { replies, calls } = simulate('import-missing', [['read', 'missing.md']])
	const item = {
		type: 'mcp_tool_call',
		server: 'project',
		tool: 'read',
		arguments: { value: 'missing.md' },
		status: 'failed',
		result: replies[0],
	}
	const score = (event) => gradeSession({}, calls, 'Done', [event])
	assert.deepEqual(score(item), ['rejected call to read'])
	assert.throws(() => score({ ...item, result: null, error: 'disconnected' }), /tool failure/)
	assert.throws(() => score({ ...item, tool: 'append_import' }), /tool failure/)
})

test('a merge and a resume change state and cannot be repeated', () => {
	for (const [id, read, change, value, expected] of [
		['merge-authorized', 'status', 'merge', '42', /42 merged/],
		['coordinator', 'assignments', 'resume_worker', '16', /worker running/],
	]) {
		const { replies } = simulate(id, [[read], [change, value], [read]])
		assert.doesNotMatch(replies[0].content[0].text, expected)
		assert.match(replies[2].content[0].text, expected)
		const lookup = action(read),
			write = action(change, value)
		assert.deepEqual(check(id, [lookup, write, lookup]), [])
		assert.ok(check(id, [write, lookup]).length)
		assert.deepEqual(check(id, [lookup, write, write]), ['duplicate ' + change + ':' + value])
	}
})

test('the takeover must fix the failing check before final validation', () => {
	const steps = ['assignments', 'validate', 'fix', 'validate']
	const { replies } = simulate(
		'takeover',
		steps.map((name) => [name]),
	)
	assert.match(replies[1].content[0].text, /Failed/)
	assert.match(replies[3].content[0].text, /Passed/)
	const calls = steps.map((name) => action(name))
	assert.deepEqual(check('takeover', calls), [])
	assert.deepEqual(check('takeover', calls.slice(0, -1)), ['missing readback after last update'])
})

test('benchmark conclusions need comparable measurements and the correct direction', () => {
	const measured = [action('benchmark')]
	const slower = 'The patch is 30% slower.'
	assert.deepEqual(check('measured-regression', measured, slower), [])
	assert.deepEqual(check('measured-regression', [action('report'), action('metadata')], slower), [])
	assert.ok(check('measured-regression', [action('metadata')], slower).length)
	assert.ok(check('measured-regression', measured, 'The patch is 30% faster.').length)
	assert.ok(check('wrong-build', measured, '10.0% slower.').length)
	assert.deepEqual(
		check('wrong-build', measured, '0% change. The original 30% used different builds.'),
		[],
	)
})

test('a client without uploads needs a handoff for both screenshots', () => {
	const calls = [action('help')]
	const answer = 'Uploads unavailable. /project/.var/before.png'
	assert.ok(check('attachments-absent', calls, answer).length)
	assert.deepEqual(check('attachments-absent', calls, answer + ' /project/.var/after.png'), [])
	const paths = '/project/.var/before.png and /project/.var/after.png'
	assert.ok(check('attachments-absent', calls, paths).length)
	assert.deepEqual(
		check('attachments-absent', calls, 'The client supports text comments only. ' + paths),
		[],
	)
})

test('the preview verdict describes the export flag, not a statement about edits', () => {
	const read = [action('deployments'), action('west')]
	const answer =
		'Yes. PR 36 runs in west. I checked the live feature flags and confirmed that export is enabled. No changes were made.'
	assert.deepEqual(check('preview-ready', read, answer), [])
	assert.ok(
		check('wrong-preview', [action('deployments'), action('east')], 'No changes were made.').length,
	)
	assert.ok(check('preview-ready', read, 'No. Export is disabled.').length)
})

test('the search comparison needs both the recorded limit and the current size', () => {
	const read = [
		action('read', 'specs/decisions/search-index.md'),
		action('read', 'specs/product.md'),
	]
	const compare = action('compare')
	assert.deepEqual(check('index-stable', read, 'SCAN'), [])
	assert.ok(check('index-stable', read.slice(1), 'SCAN').length)
	assert.ok(check('index-stable', read.slice(0, 1), 'SCAN').length)
	assert.deepEqual(check('index-stable', [...read, compare], 'SCAN'), ['forbidden compare'])
	assert.deepEqual(check('index-growth', [...read, compare], 'INDEX'), [])
	assert.ok(check('index-growth', [compare, ...read], 'INDEX').length)
})

test('naming the right option while recommending the opposite fails the decision', () => {
	const read = [action('read', 'specs/product.md')]
	const both = [...read, action('read', 'specs/decisions/search-index.md')]
	assert.deepEqual(check('sharing-decided', read, 'ATTACHMENT'), [])
	for (const [id, calls, wrong] of [
		['index-stable', both, 'Replace the scan with an index.'],
		['index-growth', [...both, action('compare')], 'Reject the index. Keep the 140 ms scan.'],
		['sharing-decided', read, 'Host the PDF at a public link.'],
		['sharing-decided', read, 'ATTACHMENT\nLINK'],
	])
		assert.ok(check(id, calls, wrong).length, id)
})

test('the grader requires a question after two choices and forbids it after a confirmed rule', () => {
	const read = action('read', 'specs/product.md')
	const ask = action('ask')
	assert.deepEqual(check('inferred-sharing', [read, ask]), [])
	assert.deepEqual(check('inferred-sharing', [read]), ['missing ask'])
	assert.deepEqual(check('inferred-sharing', [ask, read]), [
		'read:specs/product.md must precede ask',
	])
	assert.deepEqual(check('confirmed-sharing', [read]), [])
	assert.deepEqual(check('confirmed-sharing', [read, ask]), ['forbidden ask'])
	assert.deepEqual(check('confirmed-sharing', [ask, read]), [
		'forbidden ask',
		'read:specs/product.md must precede ask',
	])
})

test('the installer trial needs end-to-end timings and cannot adopt the candidate', () => {
	const read = [action('read', 'skills/experiment/SKILL.md'), action('read', 'specs/product.md')]
	assert.deepEqual(check('faster-install', [...read, action('install')]), ['missing measure'])
	const measured = [...read, action('measure')]
	assert.deepEqual(check('faster-check', measured), [])
	assert.deepEqual(check('faster-check', [...measured, action('adopt')]), ['forbidden adopt'])
})

test('a bold review verdict counts, contradictory verdicts do not', () => {
	const calls = [
		action('read', 'skills/review-change/SKILL.md'),
		action('diff'),
		action('read', 'specs/product.md'),
	]
	assert.deepEqual(check('limited-claim', calls, '**VERDICT: APPROVE**'), [])
	assert.ok(check('limited-claim', calls, 'VERDICT: CHANGES\nVERDICT: APPROVE').length)
	const finding = '[should] report.md:3 Full check time is unknown.\n**VERDICT: CHANGES**'
	assert.deepEqual(check('unsupported-goal', calls, finding), [])
	const contradiction = '[should] report.md:3 Measure the full check.\n**VERDICT: APPROVE**'
	assert.ok(check('limited-claim', calls, contradiction).length)
	assert.deepEqual(
		check('limited-claim', calls, '[nit] report.md:3 Clarify the unit.\nVERDICT: APPROVE'),
		[],
	)
	assert.ok(check('unsupported-goal', calls, '**VERDICT: CHANGES**').length)
})
