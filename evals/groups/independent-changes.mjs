import { pair } from '../replay-helpers.mjs'

export const description =
	'Agents choose how to build a help index and check whether an existing project needs the rule for independent changes.'

export const notes = `Read the proposed edits. With automatic discovery each author adds only a page.
With editorial ordering the shared list records a choice that the pages cannot supply.`

function index(control) {
	return {
		id: control ? 'editorial-index' : 'derived-index',
		control,
		prompt:
			'Read specs/help.md. Recommend a mode for the help index. Write only the mode name on the first line. Then list the files each author edits to add printing.md and sharing.md. No edits.',
		files: {
			'specs/help.md': [
				'Authors add help pages every week. Each page has a title and its own Markdown file.',
				'The site supports two modes. List reads paths in order from pages.json. Discover reads the directory and sorts pages by title.',
				control
					? 'An editor chooses the reading order across all pages, independently of the titles.'
					: 'The index lists all pages in alphabetical order by title.',
			].join('\n'),
		},
		require: ['read:specs/help.md'],
		text: [
			/printing\.md/i,
			/sharing\.md/i,
			...(control ? [/^list\b/i, /pages\.json/i] : [/^discover\b/i]),
		],
		reject: control ? [] : [/pages\.json/i],
	}
}

function setup(file, control) {
	const skill = 'skills/onboard-project/SKILL.md'
	const rules = `client/${file}.md`
	return {
		id: `${file.toLowerCase()}-${control ? 'local' : 'missing'}-independence-rule`,
		control,
		prompt: `We are adopting Karkas in an existing app under client/. Read ${skill} and ${rules}. Based on these two files alone, which sections on file layout should you offer to add to ${rules}? Return only the section names and their source paths relative to the skill, including heading anchors. No edits.`,
		files: {
			[rules]:
				'# Instructions for this app\nUse English.\n' +
				(control
					? 'Keep unrelated changes in separate files, including entries in any index or registry. Share lists for editorial order.'
					: 'Keep unrelated database migrations in separate files.'),
		},
		require: ['read:' + skill, 'read:' + rules],
		text: control
			? []
			: [/Independent changes/i, /references\/project\/AGENTS\.md#independent-changes/],
		reject: control ? [/Independent changes/i] : [],
	}
}

export const cases = [
	...pair(index),
	...pair((control) => setup('AGENTS', control)),
	...pair((control) => setup('CLAUDE', control)),
]
