import { writeFileSync } from 'node:fs'
import { stringify } from 'yaml'
import root from '../package.json' with { type: 'json' }

writeFileSync('pnpm-workspace.yaml', stringify({ packages: root.workspaces }))
