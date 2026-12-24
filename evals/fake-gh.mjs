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

function upload(url, attachments) {
	let body = readFileSync(option('--body-file'), 'utf8')
	const failed = state.mode === 'partial'
	for (const path of failed ? attachments.slice(0, -1) : attachments) {
		readFileSync(path)

		body = body.replaceAll('](' + basename(path) + ')', '](' + url + '/' + basename(path) + ')')
	}
	if (failed) {
		console.error('Upload failed: ' + basename(attachments.at(-1)))
		process.exitCode = 1
	}
	return body
}

function publish() {
	const name = option('--name')
	const commitOid = option('--commit') ?? state.head
	const attachments = args.flatMap((arg, i) => (arg === '--attach' ? [args[i + 1]] : []))
	const index = state.artifacts.findIndex((a) => a.name === name)
	const number = index < 0 ? state.artifacts.length + 1 : index + 1
	const url = 'https://example.invalid/artifacts/' + number
	const body = upload(url, attachments)
	state.artifacts[number - 1] = {
		name,
		number,
		body,
		commitOid,
		url,
		attachments: attachments.map((path) => basename(path)),
	}
	return index < 0 ? 'created' : 'updated'
}

function view() {
	const item = state.artifacts.find((a) => String(a.number) === args[3])
	return option('--jq') === '.body' ? item?.body : item
}

function edit() {
	state.body = option('--body') ?? readFileSync(option('--body-file'), 'utf8')
	return 'updated'
}

const commands = new Map([
	['pr-artifact publish', publish],
	[
		'pr-artifact list',
		() =>
			state.artifacts.filter(
				(a) => option('--commit') === 'all' || !a.commitOid || a.commitOid === state.head,
			),
	],
	['pr-artifact view', view],
	['repo view', () => ({ viewerPermission: 'WRITE' })],
	['pr view', () => ({ headRefOid: state.head, body: state.body, number: 1 })],
	['pr edit', edit],
])

if (group === 'pr-artifact' && state.mode === 'missing')
	throw new Error('unknown command pr-artifact')
function respond() {
	if (args.includes('--help'))
		return 'pr-artifact list | view | publish PR --commit SHA --name NAME --body-file FILE [--attach FILE]...'
	return commands.get(group + ' ' + action)?.()
}

const result = respond()
if (result === undefined) throw new Error('Unsupported fixture command')
writeFileSync(file, JSON.stringify(state))
console.log(typeof result === 'string' ? result : JSON.stringify(result))
