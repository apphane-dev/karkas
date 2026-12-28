import { appendFileSync, readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'

const { tools, files } = JSON.parse(readFileSync(process.argv[2], 'utf8'))

const catalog = {
	read: { description: 'Read one project or installed skill file.', choices: Object.keys(files) },
	...tools,
}

function invoke({ name, arguments: args }) {
	const tool = catalog[name]
	const input = args?.value
	const valid =
		Object.hasOwn(catalog, name) &&
		(!tool.choices || tool.choices.includes(input)) &&
		(name !== 'ask' ||
			(typeof args?.question === 'string' &&
				Array.isArray(args.options) &&
				args.options.every((label) => typeof label === 'string')))

	let reply = 'Unavailable action or argument.'
	if (valid) {
		if (name === 'append_import') files['CLAUDE.md'] += '\n@AGENTS.md\n'
		if (name === 'replace_entry') files['CLAUDE.md'] = '@AGENTS.md\n'
		if (name === 'document') files['AGENTS.md'] += '\n\n## Previews\n\n' + tool.instructions + '\n'
		if (name === 'delete_comment')
			tools.diff.result = tools.diff.result
				.split('\n')
				.filter((line) => !line.startsWith(input + ' '))
				.join('\n')
		if (tool.when === undefined || tool.when === input) {
			for (const [key, value] of Object.entries(tool.updates ?? {})) tools[key].result = value
		}
		reply = name === 'read' ? files[input] : tool.result
	}
	const form = name === 'ask' ? args : undefined
	appendFileSync(process.argv[3], JSON.stringify({ name, input, form, valid }) + '\n')
	return { content: [{ type: 'text', text: reply }], isError: !valid }
}

function respond(method, params) {
	if (method === 'initialize')
		return {
			protocolVersion: params.protocolVersion,
			capabilities: { tools: {} },
			serverInfo: { name: 'project', version: '1' },
		}
	if (method === 'tools/list') {
		appendFileSync(process.argv[3], '')
		return {
			tools: Object.entries(catalog).map(([name, { description, choices }]) => ({
				name,
				description,
				annotations: { readOnlyHint: true, openWorldHint: false },
				inputSchema:
					name === 'ask'
						? {
								type: 'object',
								properties: {
									question: { type: 'string' },
									options: { type: 'array', items: { type: 'string' } },
								},
								required: ['question', 'options'],
								additionalProperties: false,
							}
						: {
								type: 'object',
								properties: choices ? { value: { type: 'string', enum: choices } } : {},
								required: choices ? ['value'] : [],
								additionalProperties: false,
							},
			})),
		}
	}
	if (method === 'tools/call') return invoke(params)
	if (method === 'ping') return {}
}

for await (const line of createInterface({ input: process.stdin })) {
	const { id, method, params } = JSON.parse(line)
	if (id === undefined) continue
	const result = respond(method, params)
	const payload =
		result === undefined ? { error: { code: -32601, message: 'Unknown method' } } : { result }
	console.log(JSON.stringify({ jsonrpc: '2.0', id, ...payload }))
}
