import { spawnSync } from 'node:child_process'
import { chmod, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { slices, type Stack } from './slices'

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const fragments = ['AGENTS.md', 'README.md', 'mise.toml']
const renamedFiles = new Map([
	['_gitignore', '.gitignore'],
	['_npmrc', '.npmrc'],
])

export type ScaffoldOptions = {
	targetDirectory: string
	packageName: string
	stack: Stack
	/** Markdown that says what the app is for. */
	brief?: string
	force?: boolean
	initializeGit?: boolean
}

export type ScaffoldResult = {
	targetDirectory: string
	packageName: string
	gitInitialized: boolean
}

export function normalizePackageName(input: string): string {
	return input
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9._-]+/g, '-')
		.replace(/^[._-]+|[._-]+$/g, '')
		.slice(0, 214)
}

export function packageNameFromTarget(targetDirectory: string): string {
	return normalizePackageName(basename(resolve(targetDirectory)))
}

export function projectTitle(packageName: string): string {
	return packageName
		.replace(/^@[^/]+\//, '')
		.split(/[-_.]+/)
		.filter(Boolean)
		.map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
		.join(' ')
}

export async function isDirectoryEmpty(path: string): Promise<boolean> {
	try {
		return (await readdir(path)).length === 0
	} catch (error) {
		if (isMissingPathError(error)) return true
		throw error
	}
}

export async function scaffoldProject(options: ScaffoldOptions): Promise<ScaffoldResult> {
	const targetDirectory = resolve(options.targetDirectory)
	const packageName = normalizePackageName(options.packageName)
	if (!packageName) throw new Error('Project name must contain a letter or number.')

	if (!(await isDirectoryEmpty(targetDirectory))) {
		if (!options.force) throw new Error(`Target directory is not empty: ${targetDirectory}`)
		await rm(targetDirectory, { recursive: true, force: true })
	}

	await mkdir(targetDirectory, { recursive: true })
	const replacements = {
		'{{project-name}}': packageName,
		'{{project-title}}': projectTitle(packageName),
		...stackVariables(options.stack),
	}
	const sources = slices(options.stack).map((name) => join(packageRoot, 'slices', name))
	await Promise.all(sources.map((source) => copySlice(source, targetDirectory, replacements)))
	await Promise.all(
		fragments.map(async (name) => {
			const parts = await Promise.all(sources.map((source) => optionalFile(join(source, name))))
			const content = parts
				.filter(Boolean)
				.map((part) => part.trimEnd())
				.join('\n\n')
			await writeFile(join(targetDirectory, name), substitute(content, replacements) + '\n')
		}),
	)
	await mergeDependencies(sources, targetDirectory)
	if (options.brief !== undefined) {
		await writeFile(join(targetDirectory, 'specs/brief.md'), options.brief)
	}

	const gitInitialized = options.initializeGit ? initializeGitRepository(targetDirectory) : false
	return { targetDirectory, packageName, gitInitialized }
}

function stackVariables(stack: Stack): Record<string, string> {
	if (stack.app === 'astro') return { '{{dev-server}}': 'astro dev --ignore-lock' }
	const native = stack.view === 'jsx'
	const msw = stack.backend === 'rest-msw'
	return {
		'{{dev-server}}': 'vite',
		'{{jsx-runtime}}': native ? 'preserve' : 'react-jsx',
		'{{jsx-source}}': native ? '@reatom/jsx' : 'react',
		'{{oxc-import}}': native ? "import { oxc } from './oxc.mjs'\n" : '',
		'{{oxc-option}}': native ? '\toxc,\n' : '',
		'{{msw-import}}': msw ? "import { msw } from 'msw/vite'\n" : '',
		'{{msw-plugin}}': msw ? 'msw()' : '',
	}
}

async function optionalFile(path: string) {
	try {
		return await readFile(path, 'utf8')
	} catch (error) {
		if (isMissingPathError(error)) return ''
		throw error
	}
}

function substitute(text: string, replacements: Record<string, string>) {
	for (const [token, replacement] of Object.entries(replacements)) {
		text = text.replaceAll(token, replacement)
	}
	return text
}

type Dependencies = Record<'dependencies' | 'devDependencies', Record<string, string>>

async function mergeDependencies(sources: string[], directory: string) {
	const file = join(directory, 'package.json')
	const manifest: Dependencies = JSON.parse(await readFile(file, 'utf8'))
	const parts = await Promise.all(
		sources.map((source) => optionalFile(join(source, 'dependencies.json'))),
	)
	for (const text of parts.filter(Boolean)) {
		const deps: Partial<Dependencies> = JSON.parse(text)
		Object.assign(manifest.dependencies, deps.dependencies)
		Object.assign(manifest.devDependencies, deps.devDependencies)
	}
	await writeFile(file, JSON.stringify(manifest, null, '\t') + '\n')
}

async function copySlice(
	sourceDirectory: string,
	targetDirectory: string,
	replacements: Record<string, string>,
	root = true,
): Promise<void> {
	const entries = await readdir(sourceDirectory, { withFileTypes: true })
	await Promise.all(
		entries.map(async (entry) => {
			const sourcePath = join(sourceDirectory, entry.name)
			const targetName = renamedFiles.get(entry.name) ?? entry.name
			const targetPath = join(targetDirectory, targetName)

			if (entry.isDirectory()) {
				await mkdir(targetPath, { recursive: true })
				await copySlice(sourcePath, targetPath, replacements, false)
				return
			}

			if (!entry.isFile()) return
			if (root && (fragments.includes(entry.name) || entry.name === 'dependencies.json')) return
			const [contents, sourceStats] = await Promise.all([readFile(sourcePath), stat(sourcePath)])
			const output = contents.includes(0)
				? contents
				: substitute(contents.toString('utf8'), replacements)
			await writeFile(targetPath, output, { flag: 'wx' })
			await chmod(targetPath, sourceStats.mode)
		}),
	)
}

function initializeGitRepository(targetDirectory: string): boolean {
	if (spawnSync('git', ['--version']).error) return false

	git(targetDirectory, 'init', '--quiet', '--initial-branch=main')
	git(targetDirectory, 'add', '.')
	git(targetDirectory, 'commit', '--quiet', '-m', 'Initial commit')
	return true
}

function git(cwd: string, ...args: string[]) {
	const result = spawnSync('git', args, { cwd, encoding: 'utf8' })
	if (result.status !== 0) throw new Error(`git ${args[0]} failed: ${result.stderr}`)
}

function isMissingPathError(error: unknown): error is NodeJS.ErrnoException {
	return error instanceof Error && 'code' in error && error.code === 'ENOENT'
}
