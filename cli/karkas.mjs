#!/usr/bin/env node
const [command, ...args] = process.argv.slice(2)
if (command === 'backlog' && !args.length) {
	await import('./backlog.mjs')
} else if (command === 'check' && args.length === 1 && args[0] === 'specs') {
	await import('./skills/onboard-project/references/project/.config/scripts/specs.mjs')
	if (!process.exitCode) await import('./backlog.mjs')
} else {
	console.log('Usage: karkas backlog | karkas check specs')
	if (command !== '--help') process.exitCode = 1
}
