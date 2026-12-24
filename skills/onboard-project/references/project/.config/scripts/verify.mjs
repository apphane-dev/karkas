import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync, appendFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

function git(...args) {
	const result = spawnSync('git', args, { encoding: 'utf8' })
	return result.status === 0 ? result.stdout.trimEnd() : null
}

function revision() {
	const status = git('status', '--porcelain', '--untracked-files=normal')
	return {
		head: git('rev-parse', '--verify', 'HEAD'),
		dirty: status === null ? null : status !== '',
	}
}

const root = '.var/verification'
mkdirSync(root, { recursive: true })
const started = new Date()
const folder = mkdtempSync(join(root, started.toISOString().replaceAll(':', '-') + '-'))
const log = join(folder, 'checks.log')
const command = ['mise', 'run', 'ci']
const before = revision()
const child = spawn(command[0], command.slice(1), {
	env: { ...process.env, KARKAS_EVIDENCE: resolve(folder) },
	stdio: ['ignore', 'pipe', 'pipe'],
})
for (const stream of ['stdout', 'stderr']) {
	child[stream].on('data', (data) => {
		process[stream].write(data)
		appendFileSync(log, data)
	})
}
child.on('error', (error) => {
	console.error(error.message)
	appendFileSync(log, error.message)
})
const code = await new Promise((done) => child.once('close', done))
const exitCode = code === null || code < 0 ? 1 : code
const report = {
	command,
	started,
	finished: new Date(),
	exitCode,
	before,
	after: revision(),
	files: readdirSync(folder, { recursive: true }).sort(),
}
writeFileSync(join(folder, 'report.json'), JSON.stringify(report, null, 2) + '\n')
console.log(`Verification report: ${folder}/report.json`)
process.exitCode = exitCode
