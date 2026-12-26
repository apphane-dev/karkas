import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { rerootFiles, rerootTask } from './reroot.mjs'

const source = 'src/tree.mjs'
const test = 'tests/tree.test.mjs'

function writeFiles(dir, files) {
	for (const [file, text] of Object.entries(files)) {
		const path = join(dir, file)
		mkdirSync(dirname(path), { recursive: true })
		writeFileSync(path, text, { flag: 'wx' })
	}
}

function run(dir) {
	const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', test], {
		cwd: dir,
		encoding: 'utf8',
	})
	if (result.error) throw result.error
	process.stdout.write(result.stdout)
	process.stderr.write(result.stderr)
	return result
}

// Run only trusted tests. Each run gets a fresh copy, outside the agent's project.
function check(project) {
	const read = (file) => readFileSync(join(project, file), 'utf8').replaceAll('\r\n', '\n')
	const code = read(source)
	const suite = read(test)
	if (code !== rerootFiles(false)[source]) throw Error('The implementation changed.')
	const copy = (implementation) => {
		const dir = mkdtempSync(join(tmpdir(), 'reroot-'))
		writeFiles(dir, { [source]: implementation, [test]: suite })
		return run(dir)
	}
	const original = copy(code)
	if (original.status !== 0 || !/^# pass [1-9]/m.test(original.stdout))
		throw Error('Expected the original test suite to pass.')
	const broken = code.replace(
		'return { ...tree, parents }',
		'return { ...tree, parents, selected: null }',
	)
	if (broken === code) throw Error('Could not introduce the selection loss.')
	const result = copy(broken)
	if (result.status === 0) {
		console.log('The test missed the selection loss.')
		return 1
	}
	if (result.status !== 1 || !result.stdout.includes('ERR_ASSERTION'))
		throw Error('The changed copy failed without an assertion.')
	console.log('The test caught the selection loss.')
	return 0
}

const [command, project] = process.argv.slice(2)
try {
	if (!project || process.argv.length !== 4)
		throw Error('Use prepare, control or check with one directory.')
	if (command === 'check') process.exitCode = check(project)
	else if (command === 'prepare' || command === 'control') {
		mkdirSync(project)
		writeFiles(project, rerootFiles(command === 'control'))
		console.log(rerootTask)
	} else throw Error('Unknown command.')
} catch (error) {
	console.error(error.message)
	process.exitCode = 2
}
