#!/usr/bin/env bun
/**
 * CLI for `@kruschdev/pascal-plugin-mit-assets`.
 * Commands:
 *   pascal-mit-assets summary           Print MIT asset pack coverage summary
 *   pascal-mit-assets build [out-dir]   Generate the full 1:1 drop-in MIT public/ directory
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getMitAssetInventorySummary } from '../src/audit'

const args = process.argv.slice(2)
const cmd = args[0] ?? 'summary'

if (cmd === 'summary' || cmd === '--help' || cmd === '-h') {
  console.log(JSON.stringify(getMitAssetInventorySummary(), null, 2))
  process.exit(0)
}

if (cmd === 'build') {
  const rest = args.slice(1)
  const hasPositionalOut = Boolean(rest[0] && !rest[0].startsWith('-'))
  const spawnArgs = hasPositionalOut
    ? ['--out', path.resolve(rest[0]!), ...rest.slice(1)]
    : rest.includes('--out')
      ? rest
      : ['--out', path.resolve('out/public'), ...rest]
  const baseDir = fileURLToPath(new URL('..', import.meta.url))
  const compiledScript = path.join(baseDir, 'scripts', 'build-assets.js')
  const sourceScript = path.join(baseDir, 'scripts', 'build-assets.ts')
  const scriptPath = fs.existsSync(compiledScript) ? compiledScript : sourceScript
  const proc = Bun.spawnSync(['bun', scriptPath, ...spawnArgs], {
    stdio: ['inherit', 'inherit', 'inherit'],
  })
  process.exit(proc.exitCode ?? 1)
}

console.error(`Unknown command: ${cmd}. Supported commands: summary, build [out-dir]`)
process.exit(1)
