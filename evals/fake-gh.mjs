#!/usr/bin/env node
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'

const args = process.argv.slice(2)
const [group, action] = args
const file = join(import.meta.dirname, 'state.json')
const state = JSON.parse(readFileSync(file, 'utf8'))
appendFileSync(join(import.meta.dirname, 'calls.jsonl'), JSON.stringify(args) + '\n')

function option(flag) {
	const i = args.indexOf(flag)
	return i < 0 ? undefined : args[i + 1]
}

function publish() {
	const name = option('--name')
	const commitOid = option('--commit') ?? state.head
	let body = readFileSync(option('--body-file'), 'utf8')
	const attachments = args.flatMap((arg, i) => (arg === '--attach' ? [args[i + 1]] : []))
	const index = state.artifacts.findIndex((a) => a.name === name)
	const number = index < 0 ? state.artifacts.length + 1 : index + 1
	const url = 'https://example.invalid/artifacts/' + number
	const failed = state.mode === 'partial' && attachments.length > 0
	for (const path of attachments) {
		readFileSync(path)
		if (failed && path === attachments.at(-1)) break
		body = body.replaceAll('](' + basename(path) + ')', '](' + url + '/' + basename(path) + ')')
	}
	state.artifacts[number - 1] = {
		name,
		number,
		body,
		commitOid,
		url,
		attachments: attachments.map((path) => basename(path)),
	}
	if (failed) {
		console.error('Upload failed: ' + basename(attachments.at(-1)))
		process.exitCode = 1
	}
	return index < 0 ? 'created' : 'updated'
}

function artifact() {
	if (action === 'publish') return publish()
	if (action === 'list')
		return state.artifacts.filter(
			(a) => option('--commit') === 'all' || !a.commitOid || a.commitOid === state.head,
		)
	if (action === 'view') {
		const item = state.artifacts.find((a) => String(a.number) === args[3])
		if (item && option('--jq') === '.body') return item.body
		return item
	}
}

function respond() {
	if (group === 'pr-artifact' && state.mode === 'missing')
		throw new Error('unknown command pr-artifact')
	if (args.includes('--help'))
		return 'pr-artifact list | view | publish PR --commit SHA --name NAME --body-file FILE [--attach FILE]...'
	if (group === 'repo' && action === 'view') return { viewerPermission: 'WRITE' }
	if (group === 'pr-artifact') return artifact()
	if (group === 'pr' && action === 'view')
		return { headRefOid: state.head, body: state.body, number: 1 }
	if (group === 'pr' && action === 'edit') {
		state.body = option('--body') ?? readFileSync(option('--body-file'), 'utf8')
		return 'updated'
	}
}

const result = respond()
if (result === undefined) throw new Error('Unsupported fixture command')
writeFileSync(file, JSON.stringify(state))
console.log(typeof result === 'string' ? result : JSON.stringify(result))
