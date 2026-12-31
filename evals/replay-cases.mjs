import { readdirSync } from 'node:fs'

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function validate(c, rubric) {
	if (typeof c.control !== 'boolean') throw Error(c.id + ' needs a control flag')
	if (c.expected !== undefined) {
		if (!rubric || !c.control || !c.final?.trim() || !['CLEAR', 'UNCLEAR'].includes(c.expected))
			throw Error(c.id + ': invalid reader control')
		return
	}
	if (!c.prompt?.trim()) throw Error(c.id + ' needs a prompt')
	if (
		c.choice !== undefined &&
		(typeof c.choice !== 'string' || !c.choice || c.choice !== c.choice.trim())
	)
		throw Error(c.id + ' needs a non-empty choice without surrounding whitespace')
	if (
		!c.question &&
		!c.choice &&
		!['require', 'forbid', 'any', 'once', 'before', 'readback', 'finding', 'text', 'reject'].some(
			(key) => c[key]?.length,
		)
	)
		throw Error(c.id + ' needs a scoring rule')
}

export async function discover(directory = new URL('./groups/', import.meta.url)) {
	const groups = []
	const ids = new Map()
	for (const file of readdirSync(directory).sort()) {
		if (!file.endsWith('.mjs')) continue
		const name = file.slice(0, -4)
		if (!slug.test(name)) throw Error('Invalid group filename: ' + file)
		const { description, notes, cases, rubric } = await import(new URL(file, directory))
		if (!description?.trim() || !Array.isArray(cases))
			throw Error(name + ' needs a description and cases')
		for (const c of cases) {
			if (typeof c.id !== 'string' || !slug.test(c.id)) throw Error(name + ': invalid case ID')
			if (ids.has(c.id)) throw Error(`Duplicate case ${c.id} in ${ids.get(c.id)} and ${name}`)
			ids.set(c.id, name)
			validate(c, rubric)
		}
		if (!cases.some((c) => c.control) || !cases.some((c) => !c.control))
			throw Error(name + ' needs a case and a control')
		groups.push({
			name,
			description,
			notes,
			rubric,
			cases: cases.map((c) => ({ ...c, source: name })),
		})
	}
	if (!groups.length) throw Error('No replay groups found')
	return groups
}

export function prepare({ prepare: setup, ...fixture }) {
	return { ...setup?.(), ...fixture }
}

export function select(groups, flags) {
	const { group, messages, list, case: ids } = flags
	if ([group, ids, messages].filter((value) => value !== undefined).length > 1)
		throw Error('Choose --group, --messages or --case')
	if (ids !== undefined && list) throw Error('Use --list with a group or the full catalogue')
	const name = messages ? 'message-clarity' : group
	if (name !== undefined) {
		const match = groups.find((g) => g.name === name)
		if (!match) throw Error('Unknown group: ' + name)
		return [match]
	}
	return list ? groups : groups.filter((g) => !g.rubric)
}

export function catalogue(groups) {
	return groups
		.map(({ name, description, cases, notes }) =>
			[
				name,
				'Expected behaviour: ' + description,
				...cases.map((c) => '  ' + c.id + (c.control ? ' (control)' : '')),
				...(notes ? [notes] : []),
			].join('\n'),
		)
		.join('\n\n')
}
