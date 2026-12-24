import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'

// Use the checker and Markdown dependencies installed in the generated project.
const script = resolve('.config/scripts/specs.mjs')

function check(extra) {
	const cwd = mkdtempSync(join(tmpdir(), 'karkas-specs-'))
	for (const [file, text] of Object.entries({
		'specs/README.md': '# Product map\n[Rules](product.md#s1-save)',
		'specs/backlog/README.md': '# Work',
		'specs/product.md': '# Rules\n\n## S1 Save\n\nKeep edits.',
		...extra,
	})) {
		const path = join(cwd, file)
		mkdirSync(dirname(path), { recursive: true })
		writeFileSync(path, text)
	}
	return spawnSync(process.execPath, [script], { cwd, encoding: 'utf8' })
}

test('resolves cross-file links and scenario IDs in prose', () => {
	const result = check({
		'specs/brief.md': 'Free text from the user mentioning S9',
		'specs/design.md':
			'# Editor\nS1 uses [the rule][save].\n\n[save]: product.md#s1-save\n\n```\nS9 [sample](missing)\n```',
		'KARKAS.md': '## Specs\n[Rules](specs/product.md)',
	})
	assert.equal(result.status, 0, result.stderr)
	assert.match(result.stdout, /Scenarios: 1/)
})

test('reports broken links, duplicate IDs and stale references together', () => {
	const result = check({
		'specs/product/editor.md': '# Edits\n\n## S1 Undo',
		'specs/design.md': 'S8 [missing anchor](product.md#other)',
		'KARKAS.md': '[owner](missing.md)',
	})
	assert.equal(result.status, 1)
	assert.match(result.stderr, /duplicate S1/)
	assert.match(result.stderr, /design.md: unknown scenario S8/)
	assert.match(result.stderr, /expected one top-level title/)
	assert.match(result.stderr, /missing heading in product.md#other/)
	assert.match(result.stderr, /invalid local link missing.md/)
})

const glossary = (...rows) =>
	['---', 'owner: product', '---', '# Rules', '', '  <!-- glossary -->', '', ...rows].join('\n')

test('accepts translated glossary headers and leaves an unmarked table alone', () => {
	const result = check({
		'specs/product.md': glossary(
			'| Термин | Значение | en | pt-BR | Не |',
			'| --- | --- | --- | --- | --- |',
			'| Неделя | Семь дней с понедельника | Week | Semana | план, спринт |',
			'| План | Цели \\| заметки на неделю | Plan | Plano | |',
		),
		'specs/design.md': '# Editor\n\n| Term | Notes |\n| --- | --- |\n| Week | |\n| Week | |',
		'specs/README.md': '# Map\n\n```md\n<!-- glossary -->\n```',
	})
	assert.equal(result.status, 0, result.stderr)
	assert.match(result.stdout, /Glossary terms: 2/)
})

test('reports each contradictory or incomplete glossary row with its line', () => {
	const result = check({
		'specs/product.md': glossary(
			'| Term | Meaning | ru | Avoid |',
			'| --- | --- | --- | --- |',
			'| Week | Seven days | Неделя | sprint |',
			'| week | A work period | Спринт | |',
			'| Plan | Goals for a week | неделя | |',
			'| Note | | | memo, note |',
			'| Tag | A | B | C | D |',
		),
		'specs/product/teams.md': '# Teams\n\n<!-- glossary -->',
		'specs/README.md': '# Map',
	})
	assert.equal(result.status, 1)
	assert.deepEqual(result.stderr.trim().split('\n'), [
		'specs/product/teams.md:3: the glossary is already at specs/product.md:6. Move these terms there and delete this marker.',
		'specs/product.md:11: "week" is already defined on line 10. Merge the rows or rename one term.',
		'specs/product.md:12: ru "неделя" already translates "Week" on line 10. Give each term its own translation.',
		'specs/product.md:13: "Note" has no ru translation. Add the preferred one, or repeat the term if ru keeps it.',
		'specs/product.md:13: "Note" has no meaning. Define it in one sentence.',
		'specs/product.md:13: "Note" is both the term and a word to avoid. Delete it from the last column.',
		'specs/product.md:14: row has 5 cells, expected 4. Fill each column, write a literal pipe as \\| and leave a blank line after the table.',
	])
})

test('rejects a glossary that the checker cannot read', () => {
	for (const [rows, message] of [
		[['Some text.'], /product.md:6: no table directly below/],
		[['| Term | Meaning |', '| --- | --- |'], /product.md:8: the glossary needs columns/],
		[
			['| Term | Meaning | Avoid | ru-RU | |', '| --- | --- | --- | --- | --- |'],
			/product.md:8: glossary column "Avoid" is not a language code/,
		],
	]) {
		const result = check({ 'specs/product.md': glossary(...rows) })
		assert.equal(result.status, 1)
		assert.match(result.stderr, message)
	}
})
