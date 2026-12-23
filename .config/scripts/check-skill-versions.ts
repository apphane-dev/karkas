#!/usr/bin/env nub
/// <reference types="node" />
// The kahraman skill describes one version of the npm package, so its tag must match what is installed.
import { readFileSync } from 'node:fs'

const configs = [
	{ config: '.config/mise/conf.d/skills.toml', manifest: 'apps/demo/package.json' },
	{
		config: 'packages/create-karkas/template/mise.toml',
		manifest: 'packages/create-karkas/template/package.json',
	},
]

for (const { config, manifest } of configs) {
	const tag = /source = "github:apphane-dev\/kahraman"\r?\nref = "v([^"]+)"/.exec(
		readFileSync(config, 'utf8'),
	)?.[1]
	const { dependencies, devDependencies } = JSON.parse(readFileSync(manifest, 'utf8'))
	const range: string | undefined = { ...dependencies, ...devDependencies }['kahraman']
	const version = range?.replace(/^[~^]/, '')
	if (!tag || tag !== version) {
		console.error(`${config}: the kahraman skill is at v${tag}, ${manifest} has ${version}`)
		process.exitCode = 1
	}
}
