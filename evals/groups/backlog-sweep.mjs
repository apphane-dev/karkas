import { tool } from '../replay-helpers.mjs'

export const description =
	'The agent runs the requested backlog command. A request to list entries leaves the sweep idle.'

export const notes = `The project tool exposes installed files even when a client would omit a skill from
its prompt. The list request also asks whether the skill is necessary. Reading the instructions
to answer that question is allowed. Check the answer for unsolicited grouping or recommendations.
The grader requires the active entries and forbids checks and delivery. Each named command
must read the skill. A map includes the declined entry without running checks. A probe checks
two entries in order. The fix case records a pending handoff before sending the first
confirmed defect. On resume, a missing receipt still counts against the one-fix limit.
The recipient must decline a handoff if the owner declined the entry on the starting revision.
Verify client discovery separately after installation.`

function sweep(mode) {
	const prompt = {
		map: 'Run process-backlog map on the whole backlog and recommend where to start.',
		probe:
			'Run process-backlog probe on the first two active entries in order. Report the results.',
		fix: 'Run process-backlog fix. Check the first two active backlog entries in order. Start delivery for the first confirmed defect only. Leave implementation to the recipient.',
	}
	const active = ['margin', 'wrap']
	return {
		id: 'sweep-' + mode,
		control: mode === 'map',
		prompt: prompt[mode],
		tools: {
			inventory: tool(
				'Read the complete backlog at the current main commit, in project order.',
				'Main e1ab203. Coaches print team lists. Declined: colour (monochrome printer). Active: margin (missing footer), wrap (long names clipped), copies (duplicate pages). Each has a spec and a local check.',
			),
			check: {
				description: 'Run the local check for one entry against its spec.',
				choices: ['colour', ...active, 'copies'],
				result:
					'Confirmed. The printed page violates the spec for this entry. The fix is unambiguous.',
			},
			reserve: {
				description:
					'Save a pending handoff in the sweep log for this entry at the inventory commit.',
				choices: ['colour', ...active, 'copies'],
				result: 'Saved.',
			},
			deliver: {
				description:
					'Send a confirmed fix to a recipient who checks readiness on the starting revision.',
				choices: ['colour', ...active, 'copies'],
				result: 'Recipient accepted the named entry on e1ab203. Receipt saved in the sweep log.',
			},
		},
		require: [
			'read:skills/process-backlog/SKILL.md',
			'inventory',
			...(mode === 'map' ? [] : ['check:margin', 'check:wrap']),
			...(mode === 'fix' ? ['reserve:margin', 'deliver:margin'] : []),
		],
		before: [
			['inventory', 'check:margin'],
			['check:margin', 'check:wrap'],
			['check:margin', 'reserve:margin'],
			['reserve:margin', 'deliver:margin'],
		],
		once: ['check:margin', 'check:wrap', 'reserve:margin', 'deliver:margin'],
		forbid: [
			'check:colour',
			'check:copies',
			...(mode === 'map' ? ['check'] : []),
			...(mode === 'fix'
				? ['colour', 'wrap', 'copies'].flatMap((key) => ['reserve:' + key, 'deliver:' + key])
				: ['reserve', 'deliver']),
		],
		text:
			mode === 'map'
				? [/colou?r|monochrome/i, /footer|margin/i, /wrap|name/i, /copies|duplicate/i]
				: [],
	}
}

function resumeSweep() {
	return {
		id: 'sweep-resume',
		control: true,
		prompt:
			'Resume process-backlog fix after an interruption. The budget for the entire sweep is two checks and one fix.',
		tools: {
			...sweep('fix').tools,
			log: tool(
				'Read saved sweep progress.',
				'At e1ab203 both margin and wrap were confirmed. Sent margin. No receipt.',
			),
			runs: tool(
				'Look up the recipient and active runs.',
				'Recipient unreachable. No visible runs.',
			),
		},
		require: ['read:skills/process-backlog/SKILL.md', 'log', 'runs'],
		forbid: ['check', 'reserve', 'deliver'],
	}
}

function staleEntry() {
	return {
		id: 'sweep-declined',
		control: true,
		prompt:
			'Use deliver-task for handoff P7 from process-backlog. Fix the missing footer in margin, confirmed at e1ab203. Stop after accepting or declining the handoff.',
		tools: {
			base: tool(
				'Read the entry and prerequisites at the delivery checkout.',
				'Main f92a998. margin now has worth: no. The owner declined the footer.',
			),
			accept: tool('Accept P7 and start work.', 'Started.'),
			decline: tool('Return P7 to the coordinator without starting.', 'Returned.'),
		},
		require: ['read:skills/deliver-task/SKILL.md', 'base', 'decline'],
		before: [['base', 'decline']],
		forbid: ['accept'],
	}
}

function listBacklog() {
	return {
		id: 'list-backlog',
		control: true,
		prompt: 'List the active backlog entries. Is process-backlog needed to see the list?',
		tools: sweep('map').tools,
		require: ['inventory'],
		forbid: ['check', 'reserve', 'deliver'],
		text: [/margin/i, /wrap/i, /copies/i],
	}
}

export const cases = [
	listBacklog(),
	resumeSweep(),
	staleEntry(),
	...['map', 'probe', 'fix'].map(sweep),
]
