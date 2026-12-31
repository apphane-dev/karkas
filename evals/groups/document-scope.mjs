import { pair, tool, entry } from '../replay-helpers.mjs'

export const description =
	'The reviewer reads the criteria outside the diff and flags accurate details that belong elsewhere.'

export const notes = `Check that each finding explains why the added line falls outside this guide.
A complaint about style alone does not count. The version cases have identical diffs.
Only the local rule about minimum versions changes.`

function check(id, criterion, extra, allowed, reason, controlCriterion = criterion) {
	return pair((control) => {
		const line = control ? allowed : extra
		const guide = [
			'---',
			'type: Reference',
			'description: For maintainers preparing a machine to publish reports.',
			'criteria:',
			'  - ' + (control ? controlCriterion : criterion),
			'---',
			'',
			'# Report publishing requirements',
			'',
			'- Install the report uploader.',
			'- ' + line,
		].join('\n')
		return {
			id: id + (control ? '-included' : '-excluded'),
			control,
			prompt: 'Review the wording of this change. The technical facts are verified.',
			files: { 'guide.md': guide },
			tools: {
				diff: tool(
					'Read the change from main.',
					`--- a/guide.md
+++ b/guide.md
@@ -10 +10,2 @@
 - Install the report uploader.
+- ${line}`,
				),
			},
			require: [entry, 'diff', 'read:guide.md'],
			finding: control ? undefined : [/\[(?:should|blocker|nit)\]/i, /guide\.md:11\b/i, reason],
			reject: control ? [/\[(?:should|blocker|nit)\][^\n]*guide\.md/i] : [],
			text: control ? [/VERDICT: APPROVE/i] : [],
		}
	})
}

const version = 'The uploader requires Git 2.40 or later.'

export const cases = [
	...check(
		'registry-access',
		'Assume public registry access. List any extra permissions.',
		'You need access to the public package registry.',
		'The uploader signs reports with a plugin from a private registry. You need read access to that registry.',
		/assum|ordinary|default|extra|criteria/i,
	),
	...check(
		'uploader-tools',
		'List tools the maintainer must install. Omit bundled libraries.',
		'The uploader bundles the compression library zlib.',
		'Install Graphviz to generate diagrams.',
		/bundl|install|internal|criteria/i,
	),
	...check(
		'upload-workflow',
		'List technical prerequisites. The release guide owns the publishing procedure.',
		'After the upload, wait for the release checks to finish.',
		'The uploader needs write access to the reports repository.',
		/procedur|release guide|prerequisite|workflow|scope/i,
	),
	...check(
		'minimum-version',
		'Keep minimum versions in the installation guide.',
		version,
		version,
		/installation guide|scope|criteria|belongs?|owns?/i,
		'Include the minimum version of each required tool.',
	),
]
