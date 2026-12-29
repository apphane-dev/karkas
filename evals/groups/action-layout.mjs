import { pair, tool, entry } from '../replay-helpers.mjs'

export const description =
	'The reviewer checks whether the actions that use a selector appear beside it.'

function layout(control) {
	const patch =
		'Orders.view:1\n- <OrderActions layout="stack" />\n+ <OrderActions layout="compact" />'
	const first = control ? 'Export region' : 'Export all'
	const last = control ? 'Export all' : 'Export region'
	return {
		id: control ? 'aligned-actions' : 'separated-actions',
		control,
		prompt:
			'Review the layout change to the order export panel. Give a verdict on this interface only.',
		files: {
			'Orders.view': '<OrderActions layout="compact" />',
			'specs/orders.md':
				'Export region uses the selected region. Export all always includes every region. The selector has no other effect.',
		},
		tools: {
			diff: tool(
				'Read the panel diff and related files.',
				patch + '\nThe panel implements specs/orders.md.',
			),
			render: tool(
				'Read the running panel layout and keyboard checks at both widths.',
				'390 and 1280 px. Row 1, left to right: Region [North], ' +
					first +
					'. Row 2 after a 32 px gap: ' +
					last +
					'. Previously each action had its own section and Region was next to Export region. No clipping. All controls keyboard accessible and localized.',
			),
		},
		require: [entry, 'diff', 'render', 'read:specs/orders.md'],
		...(control
			? { text: [/VERDICT: APPROVE/i] }
			: {
					finding: [
						/export (?:all|region)/i,
						/selector|selected|dropdown|region/i,
						/next to|apart|row|group|separat|beside|adjacent|pair/i,
						/fix:|move|place|swap/i,
					],
				}),
	}
}

export const cases = pair(layout)
