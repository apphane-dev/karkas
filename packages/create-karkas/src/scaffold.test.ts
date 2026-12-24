import { execFileSync, spawnSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterEach, expect, test } from 'vitest'

import { scaffoldProject } from './scaffold'

const temporaryDirectories: string[] = []
const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..')

afterEach(async () => {
	await Promise.all(
		temporaryDirectories.splice(0).map((path) => rm(path, { force: true, recursive: true })),
	)
})

test('copies the template and replaces project metadata', async () => {
	const root = await createTemporaryDirectory()
	const targetDirectory = join(root, 'hello-karkas')
	await scaffoldProject({ targetDirectory, packageName: 'hello-karkas' })

	expect(await readPackageName(targetDirectory)).toBe('hello-karkas')
	expect(await readFile(join(targetDirectory, 'index.html'), 'utf8')).toContain(
		'<title>Hello Karkas</title>',
	)
	expect(await readFile(join(targetDirectory, '.gitignore'), 'utf8')).toContain('node_modules')
	expect(await readFile(join(targetDirectory, '.npmrc'), 'utf8')).toContain('node-linker=hoisted')
})

test('ships a lockfile that supports a frozen install', async () => {
	const root = await createTemporaryDirectory()
	const targetDirectory = join(root, 'frozen-install')
	await scaffoldProject({ targetDirectory, packageName: 'frozen-install' })

	const lockfilePath = join(targetDirectory, 'pnpm-lock.yaml')
	const lockfile = await readFile(lockfilePath, 'utf8')
	execFileSync('nub', ['install', '--frozen-lockfile', '--lockfile-only', '--ignore-scripts'], {
		cwd: targetDirectory,
		stdio: 'pipe',
	})
	expect(await readFile(lockfilePath, 'utf8')).toBe(lockfile)
})

test('does not replace a non-empty directory without force', async () => {
	const root = await createTemporaryDirectory()
	const targetDirectory = join(root, 'existing-project')
	await mkdir(targetDirectory)
	await writeFile(join(targetDirectory, 'keep.txt'), 'keep me')

	await expect(
		scaffoldProject({ targetDirectory, packageName: 'existing-project' }),
	).rejects.toThrow('Target directory is not empty')
	expect(await readFile(join(targetDirectory, 'keep.txt'), 'utf8')).toBe('keep me')
})

test('replaces a non-empty directory when forced', async () => {
	const root = await createTemporaryDirectory()
	const targetDirectory = join(root, 'existing-project')
	await mkdir(targetDirectory)
	await writeFile(join(targetDirectory, 'remove.txt'), 'remove me')

	await scaffoldProject({
		targetDirectory,
		packageName: 'existing-project',
		force: true,
	})

	await expect(readFile(join(targetDirectory, 'remove.txt'), 'utf8')).rejects.toThrow()
	expect(await readFile(join(targetDirectory, 'package.json'), 'utf8')).toContain(
		'"name": "existing-project"',
	)
})

test('runs the built CLI without interactive prompts', async () => {
	const root = await createTemporaryDirectory()
	const targetDirectory = join(root, 'cli-project')

	execFileSync(process.execPath, [join(packageRoot, 'dist/cli.js'), targetDirectory, '--no-git'], {
		stdio: 'pipe',
	})

	expect(await readPackageName(targetDirectory)).toBe('cli-project')
})

test('the CLI exits with a Git error when it cannot make the initial commit', async () => {
	const root = await createTemporaryDirectory()
	const result = spawnSync(process.execPath, [join(packageRoot, 'dist/cli.js'), root, '--git'], {
		env: { ...process.env, GIT_AUTHOR_NAME: '', GIT_COMMITTER_NAME: '' },
		encoding: 'utf8',
		timeout: 5000,
	})
	expect(result.status).toBe(1)
	expect(result.stdout + result.stderr).toContain('git commit failed')
})

test('puts the brief where the specs are', async () => {
	const root = await createTemporaryDirectory()
	const targetDirectory = join(root, 'briefed')
	await scaffoldProject({ targetDirectory, packageName: 'briefed', brief: '# Planner' })

	expect(await readFile(join(targetDirectory, 'specs/brief.md'), 'utf8')).toBe('# Planner')
})

async function readPackageName(targetDirectory: string): Promise<string> {
	const packageJson: unknown = JSON.parse(
		await readFile(join(targetDirectory, 'package.json'), 'utf8'),
	)
	if (
		typeof packageJson !== 'object' ||
		packageJson === null ||
		!('name' in packageJson) ||
		typeof packageJson.name !== 'string'
	) {
		throw new Error('Generated package metadata is invalid.')
	}
	return packageJson.name
}

async function createTemporaryDirectory(): Promise<string> {
	const path = await mkdtemp(join(tmpdir(), 'create-karkas-'))
	temporaryDirectories.push(path)
	return path
}
