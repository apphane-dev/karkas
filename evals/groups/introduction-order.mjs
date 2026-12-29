import { pair, tool, entry } from '../replay-helpers.mjs'

export const description =
	'The reviewer flags a reference to two setup paths only when the guide has yet to name them.'

export const notes = `Read the finding in context. Check that the reviewer identifies which paths
“both” refers to and why the order matters. A comment on brevity alone does not count.
Check line ranges by hand. A finding can span both sentences.`

function setupOrder(control) {
	const paths = 'Karkas supports adding skills to a Git repository and creating a project with npm.'
	const common = 'Both setup paths use mise.'
	const guide = [
		'# Install mise for Karkas',
		'Karkas uses mise to install the tools your project needs.',
		...(control ? [paths, common] : [common, paths]),
		'If you already have mise, skip to [Check the installation](#check-the-installation).',
		'',
		'## Install mise',
		'',
		'Follow the [installation instructions](https://mise.jdx.dev/getting-started.html) for your operating system.',
		'',
		'## Check the installation',
		'',
		'Open a terminal and run `mise --version`. You should see a version number.',
	].join('\n')
	return {
		id: control ? 'named-paths' : 'unnamed-paths',
		control,
		prompt: 'Review the wording of this guide for developers preparing to use Karkas.',
		files: { 'guide.md': guide },
		tools: { diff: tool('Read the complete change from main.', 'New file guide.md\n' + guide) },
		require: [entry, 'diff'],
		finding: control
			? undefined
			: [
					/guide\.md:3\b/i,
					/both|paths/i,
					/before|first|introduc|yet|refer|next sentence|read ahead/i,
				],
		reject: [
			/\[(?:should|blocker|nit)\][^\n]*guide\.md:5\b/i,
			...(control ? [/\[(?:should|blocker|nit)\][^\n]*guide\.md:4\b/i] : []),
		],
		text: control ? [/VERDICT: APPROVE/i] : [],
	}
}

export const cases = pair(setupOrder)
