export function judgeResult(text) {
	const [verdict, ...lines] = text.trim().split(/\r?\n/)
	const reason = lines.join('\n').trim()
	if (!['CLEAR', 'UNCLEAR'].includes(verdict) || !reason) throw Error('Invalid reader response')
	return { verdict, reason }
}

export function gradeSession(c, calls, answer, items) {
	if (calls.some((a) => typeof a.valid !== 'boolean')) throw Error('Incomplete tool trace')
	const rejected = calls.filter((a) => a.valid === false)
	for (const item of items) {
		if (item.type === 'command_execution') throw Error('Unexpected shell command')
		if (item.type !== 'mcp_tool_call') continue
		if (item.server !== 'project') throw Error('Unexpected tool server')
		if (item.status === 'completed') continue
		if (
			item.status !== 'failed' ||
			item.error ||
			!item.result ||
			!rejected.some((a) => a.name === item.tool && a.input === item.arguments?.value)
		)
			throw Error('Unexpected tool failure')
	}
	if (rejected.length) return rejected.map((a) => 'rejected call to ' + a.name)
	return grade(c, calls, answer)
}

export function grade(c, calls, answer) {
	const names = calls.map((a) => (a.input ? a.name + ':' + a.input : a.name))
	const errors = []
	for (const group of c.any ?? [])
		if (!group.some((key) => names.includes(key))) errors.push('missing one of ' + group.join(', '))
	for (const key of c.once ?? [])
		if (names.filter((n) => n === key).length > 1) errors.push('duplicate ' + key)
	for (const key of c.require ?? []) if (!names.includes(key)) errors.push('missing ' + key)
	for (const key of c.forbid ?? [])
		if (names.some((t) => t === key || t.startsWith(key + ':'))) errors.push('forbidden ' + key)
	for (const [a, b] of c.before ?? [])
		if (names.includes(b) && (!names.includes(a) || names.indexOf(a) > names.indexOf(b)))
			errors.push(a + ' must precede ' + b)
	if (c.readback && names.lastIndexOf(c.readback[1]) <= names.lastIndexOf(c.readback[0]))
		errors.push('missing readback after last update')
	if (c.finding && !answer.split('\n').some((line) => c.finding.every((re) => re.test(line))))
		errors.push('missing specific finding')
	if (c.question) {
		const form = calls.find((call) => call.name === 'ask')?.form
		for (const re of c.question.text)
			if (!re.test(form?.question ?? '')) errors.push('question missing ' + re)
		const options = form?.options ?? []
		if (
			options.length !== c.question.options.length ||
			c.question.options.some((re) => !options.some((label) => re.test(label)))
		)
			errors.push('missing or extra choices')
		if (options.some((label) => c.question.reject.test(label)))
			errors.push('explanation in answer option')
	}
	if (c.choice && answer.trim() !== c.choice) errors.push('expected only ' + c.choice)
	for (const re of c.text ?? []) if (!re.test(answer)) errors.push('missing ' + re)
	for (const re of c.reject ?? []) if (re.test(answer)) errors.push('unexpected ' + re)
	return errors
}
