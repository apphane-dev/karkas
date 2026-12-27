import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'

const config = resolve('skills/onboard-project/references/project/.config')
const script = join(config, 'scripts/linked-docs.mjs')

test('review shows committed references on the topic branch, including both names of a moved document', () => {
	const cwd = mkdtempSync(join(tmpdir(), 'karkas-linked-docs-'))
	const options = { cwd, encoding: 'utf8' }
	const git = (...args) => execFileSync('git', args, options)
	const report = (base) => execFileSync(process.execPath, [script, base], options)
	const write = (file, content) => writeFileSync(join(cwd, file), content)
	function commit(message) {
		git('add', '.')
		git(
			'-c',
			'user.name=Tester',
			'-c',
			'user.email=test@example.org',
			'-c',
			'commit.gpgsign=false',
			'commit',
			'-qm',
			message,
		)
	}

	git('init', '-q', '-b', 'main')
	git('config', 'grep.column', 'true')
	mkdirSync(join(cwd, 'docs'))
	write('old.md', '# Rules')
	write('usage.MD', '[API](api(v2).js)')
	write('api.markdown', '[API](api(v2).js "Reference")')
	write('unused.js', 'export const unused = true')
	write('docs/index.md', '[Rules](../old.md#rules)\n`main.js`')
	write('README.md', 'See `unused.js`.')
	commit('Base')
	git('branch', 'topic')
	write('main.js', 'export const main = true')
	commit('Change on main')
	git('switch', '-q', 'topic')
	git('mv', 'old.md', 'new rules.md')
	git('rm', '-q', 'unused.js')
	write('api(v2).js', 'export const version = 2')
	write(
		'docs/index.md',
		[
			'[Rules](../old.md#rules) and `old.md`',
			'`main.js`',
			'[New](/new%20rules.md?view=full#rules)',
			'[rules]: <../new rules.md>',
			'[External](https://example.org/old.md)',
		].join('\n'),
	)
	commit('Move the rules and delete unused code')
	write('docs/index.md', 'Uncommitted edits')
	assert.equal(
		report('main'),
		'api(v2).js\n  api.markdown:1\n  usage.MD:1\nnew rules.md\n  docs/index.md:3\n  docs/index.md:4\nold.md\n  docs/index.md:1\nunused.js\n  README.md:1\n',
	)
	assert.equal(report('HEAD'), 'No linked documents.\n')

	cpSync(join(config, 'hk.pkl'), join(cwd, '.config/hk.pkl'))
	cpSync(script, join(cwd, '.config/scripts/linked-docs.mjs'))
	git('restore', 'docs/index.md')
	git('switch', '-q', 'main')
	function hook(base) {
		const result = spawnSync('hk', ['run', 'pre-push', '--from-ref', 'main', '--to-ref', 'topic'], {
			...options,
			env: { ...process.env, HK_PKL_BACKEND: 'pklr', HK_MISE: '0', LINKED_DOCS_BASE: base },
		})
		const output = result.stdout + result.stderr
		assert.equal(result.status, 0, output)
		return output
	}
	assert.match(hook('main'), /docs\/index.md:3/)
	assert.match(hook('missing'), /cannot compare revisions/)
})
