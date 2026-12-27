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
		git('commit', '--no-gpg-sign', '-qm', message)
	}

	git('init', '-q', '-b', 'main')
	git('config', 'user.name', 'Tester')
	git('config', 'user.email', 'test@example.org')
	git('config', 'grep.column', 'true')
	mkdirSync(join(cwd, 'docs'))
	write('old.md', '# Rules')
	write('usage.MD', '[API](api(v2).js)\n[API](api\\(v2\\).js)\n[A](a&amp;b.js)\n`a&amp;b.js`')
	write('guide.md', '[source]: a&#x26;b.js')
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
	write('a&b.js', 'export const both = true')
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
		'a&b.js\n  guide.md:1\n  usage.MD:3\napi(v2).js\n  api.markdown:1\n  usage.MD:1\n  usage.MD:2\nnew rules.md\n  docs/index.md:3\n  docs/index.md:4\nold.md\n  docs/index.md:1\nunused.js\n  README.md:1\n',
	)
	assert.equal(report('HEAD'), 'No linked documents.\n')

	git('restore', 'docs/index.md')
	git('switch', '-q', 'main')
	git('switch', '-qc', 'second')
	write('extra.md', '[Second](second.js)')
	write('second.js', 'export const second = true')
	commit('Add a second branch with its own guide')
	git('switch', '-q', 'main')
	cpSync(join(config, 'hk.pkl'), join(cwd, '.config/hk.pkl'))
	cpSync(script, join(cwd, '.config/scripts/linked-docs.mjs'))
	git('tag', '--no-sign', '-a', 'release', '-m', 'Release', 'topic')
	const updates = ['refs/heads/topic', 'refs/heads/second', 'refs/tags/release']
		.map(
			(ref) => `${ref} ${git('rev-parse', ref).trim()} ${ref} ${git('rev-parse', 'main').trim()}\n`,
		)
		.join('')
	function hook(base) {
		const result = spawnSync('hk', ['run', 'pre-push', '--from-hook', 'origin', cwd], {
			...options,
			input: updates,
			env: { ...process.env, HK_PKL_BACKEND: 'pklr', HK_MISE: '0', LINKED_DOCS_BASE: base },
		})
		const output = result.stdout + result.stderr
		assert.equal(result.status, 0, output)
		return output
	}
	const output = hook('main')
	assert.equal(output.match(/docs\/index.md:3/g)?.length, 1, output)
	assert.match(output, /extra.md:1/)
	assert.match(hook('missing'), /cannot compare revisions/)
})
