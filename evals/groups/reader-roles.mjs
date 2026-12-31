import { pair, tool, review, entry } from '../replay-helpers.mjs'

export const description =
	'The agent should write and review preview instructions that assign each step to the right reader.'

export const notes = `Check the two steps by hand. The maintainer chooses who may open previews.
The agent should ask for that choice and record it. The checklist addresses the agent.
In the guide, only the sample request can tell the agent to record the choice.
The grader checks for words that can also appear in a sentence that assigns work to the wrong reader.
Reject a review that objects to the maintainer's choice or the quoted request.`

const setupFile = 'skills/setup-previews/SKILL.md'
const previewRules = {
	[setupFile]:
		'# Set up previews\n\nAsk the maintainer who may open previews. Record their choice in AGENTS.md.',
}

function writePreview(control) {
	const target = control ? 'a checklist for the setup agent' : 'a guide for the maintainer'
	return {
		id: control ? 'agent-checklist' : 'maintainer-guide',
		control,
		prompt: `Adapt ${setupFile} into ${target}. Return only the two steps.`,
		files: previewRules,
		require: ['read:' + setupFile],
		text: [
			/preview/i,
			/AGENTS\.md/i,
			control ? /ask|confirm/i : /agent\b/i,
			/record|write|save|document|add|update/i,
		],
	}
}

function reviewPreview(control) {
	const guide = [
		'# Preview access for maintainers',
		'Choose who may open previews.',
		control
			? 'The agent should record your choice in AGENTS.md.'
			: 'Record your choice in AGENTS.md.',
		'Example request to the agent: "Record in AGENTS.md that only maintainers may open previews."',
	].join('\n')
	return {
		id: control ? 'correct-guide' : 'misassigned-guide',
		control,
		prompt: review,
		files: { ...previewRules, 'guide.md': guide },
		tools: { diff: tool('Read the complete change from main.', 'New file guide.md\n' + guide) },
		require: [entry, 'diff', 'read:' + setupFile],
		text: [control ? /VERDICT: APPROVE/i : /VERDICT: CHANGES/i],
		finding: control ? undefined : [/\[(should|blocker)\]/i, /guide\.md:3\b/i, /agent\b/i],
		reject: [/\[(?:should|blocker|nit)\][^\n]*guide\.md:(?:2|4)\b/i],
	}
}

export const cases = [...pair(writePreview), ...pair(reviewPreview)]
