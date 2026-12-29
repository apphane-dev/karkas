import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import root from '../package.json' with { type: 'json' }

const [base] = process.argv.slice(2)
if (!base) throw new Error('Pass the pull request base commit.')
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })
const start = git('merge-base', base, 'HEAD').trim()
const changed = git('diff', '--name-only', '--no-renames', '-z', start, 'HEAD').split('\0')
const before = JSON.parse(git('show', `${start}:package.json`))
const dependenciesChanged = ['github-slugger', 'marked'].some(
	(name) => before.devDependencies[name] !== root.devDependencies[name],
)

mkdirSync('.var/changesets', { recursive: true })
const output = '.var/changesets/status.json'
execFileSync('nub', ['exec', 'changeset', 'status', '--since', start, '--output', output], {
	stdio: 'inherit',
})
const { changesets } = JSON.parse(readFileSync(output, 'utf8'))
if (
	!changesets.length &&
	(dependenciesChanged || changed.some((path) => /^(skills\/|cli\/|LICENSE$)/.test(path)))
) {
	throw new Error('Run nub exec changeset add for create-karkas or use --empty to skip a release.')
}
