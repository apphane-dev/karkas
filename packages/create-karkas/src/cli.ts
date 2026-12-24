import * as p from '@clack/prompts'
import { readFile } from 'node:fs/promises'
import { relative, resolve } from 'node:path'

import type { CliOptions } from './options'
import type { ScaffoldOptions, ScaffoldResult } from './scaffold'

import { parseOptions } from './options'
import {
	isDirectoryEmpty,
	normalizePackageName,
	packageNameFromTarget,
	scaffoldProject,
} from './scaffold'

const help = `create-karkas [directory] [options]

Without stack options, create a React SPA with local data.

Options:
  --app <mode>    astro (static), spa or ssr (React)
  --view <view>   react or jsx (@reatom/jsx, SPA only)
  --backend <api> none, rest-msw or convex
  --brief <file>  Markdown that says what the app is for; implies --git
  --force         replace a non-empty target directory
  --git           initialize a Git repository
  --no-git        do not initialize Git
  --help          show this help
  --version       show the package version`

async function main() {
	const options = parseOptions(process.argv.slice(2))
	if (options.info) {
		console.log(options.info === 'help' ? help : await readPackageVersion())
		return
	}

	p.intro('Create Karkas')

	const context = await prepareScaffoldContext(options)
	const result = await runScaffold(context)

	displayNextSteps(result, context)
}

async function prepareScaffoldContext(options: CliOptions) {
	const brief = options.brief === undefined ? undefined : await readFile(options.brief, 'utf8')
	const targetDirectory = await resolveTargetDirectory(options.target)
	const packageName = getPackageName(targetDirectory)
	const force = await resolveForceMode(targetDirectory, options.force)
	const initializeGit = await resolveGitMode(options.git)

	return {
		targetDirectory,
		stack: options.stack,
		packageName,
		force,
		initializeGit,
		...(brief !== undefined && { brief }),
	}
}

async function resolveTargetDirectory(target?: string): Promise<string> {
	const targetInput = target ?? (await promptForTarget())
	return resolve(targetInput)
}

function getPackageName(targetDirectory: string): string {
	const packageName = normalizePackageName(packageNameFromTarget(targetDirectory))
	if (!packageName) throw new Error('Project directory must contain a valid package name.')
	return packageName
}

async function resolveForceMode(targetDirectory: string, forceOption: boolean): Promise<boolean> {
	if (forceOption || (await isDirectoryEmpty(targetDirectory))) {
		return forceOption
	}
	if (!process.stdin.isTTY) {
		throw new Error(
			`Target directory is not empty: ${targetDirectory}. Pass --force to replace it.`,
		)
	}
	return await promptToReplaceTarget(targetDirectory)
}

async function resolveGitMode(gitOption?: boolean): Promise<boolean> {
	if (gitOption !== undefined) return gitOption
	return process.stdin.isTTY ? await promptForGit() : false
}

async function runScaffold(context: ScaffoldOptions) {
	const progress = p.spinner()
	progress.start('Scaffolding project')
	try {
		const result = await scaffoldProject(context)
		progress.stop('Project ready')
		return result
	} catch (error) {
		progress.error('Scaffolding failed')
		throw error
	}
}

function displayNextSteps(
	result: ScaffoldResult,
	{ brief, initializeGit = false }: ScaffoldOptions,
) {
	const relativePath = relative(process.cwd(), result.targetDirectory)
	const displayPath =
		relativePath && !relativePath.startsWith('..') ? relativePath : result.targetDirectory
	const install = `cd ${displayPath}\nmise trust && mise install\nmise run prepare`
	p.note(
		brief === undefined
			? `${install}\nmise run dev`
			: `${install}\n\nThen open the project in T3 Code or another agent harness and write:\n"Shape the product from specs/brief.md."`,
		'Next steps',
	)
	warnIfGitUnavailable(initializeGit, result.gitInitialized)
	p.outro('Built on the Karkas stack — https://karkas.apphane.dev')
}

function warnIfGitUnavailable(initializeGit: boolean, gitInitialized: boolean) {
	if (initializeGit && !gitInitialized) {
		p.log.warn('Git is unavailable, so the project was created without a repository.')
	}
}

async function promptForTarget(): Promise<string> {
	if (!process.stdin.isTTY)
		throw new Error('A target directory is required in non-interactive mode.')
	const answer = await p.text({
		message: 'Where should the project be created?',
		placeholder: 'my-karkas-app',
		defaultValue: 'my-karkas-app',
		// validate runs before finalize applies defaultValue, so an empty input is valid:
		// only reject a non-empty name that cannot be normalized into a package name.
		validate: (value) =>
			value && !normalizePackageName(value) ? 'Enter a valid project name.' : undefined,
	})
	if (p.isCancel(answer)) return cancel()
	return answer
}

async function promptToReplaceTarget(targetDirectory: string): Promise<boolean> {
	const answer = await p.confirm({
		message: `${targetDirectory} is not empty. Replace its contents?`,
		initialValue: false,
	})
	if (p.isCancel(answer) || !answer) return cancel()
	return true
}

async function promptForGit(): Promise<boolean> {
	const answer = await p.confirm({ message: 'Initialize a Git repository?', initialValue: true })
	if (p.isCancel(answer)) return cancel()
	return answer
}

function cancel(): never {
	p.cancel('Cancelled')
	process.exit(1)
}

async function readPackageVersion(): Promise<string> {
	const packageJson: unknown = JSON.parse(
		await readFile(new URL('../package.json', import.meta.url), 'utf8'),
	)
	if (!isRecord(packageJson) || typeof packageJson['version'] !== 'string') {
		throw new Error('create-karkas package metadata is invalid.')
	}
	return packageJson['version']
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null
}

main().catch((error: unknown) => {
	p.log.error(error instanceof Error ? error.message : String(error))
	process.exitCode = 1
})
