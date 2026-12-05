/**
 * Production ESM + `.d.ts` build for all 8 subpath exports + CLI bin.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const distDir = path.join(rootDir, 'dist')

process.env.NODE_ENV = 'production'
fs.rmSync(distDir, { recursive: true, force: true })

const entrypoints = [
  'src/index.ts',
  'src/render.ts',
  'src/cad/index.ts',
  'src/materials/index.ts',
  'src/sfx/index.ts',
  'src/hdri/index.ts',
  'src/agent-tools.ts',
  'src/agent-operations.ts',
].map((p) => path.join(rootDir, p))

const result = await Bun.build({
  entrypoints,
  root: path.join(rootDir, 'src'),
  outdir: distDir,
  target: 'browser',
  format: 'esm',
  splitting: true,
  sourcemap: 'none',
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  external: [
    'react',
    'react/*',
    'react-dom',
    'react-dom/*',
    'react/jsx-runtime',
    'three',
    'three/*',
    'zod',
    'zustand',
    'ktx-parse',
    '@pascal-app/*',
  ],
  throw: false,
})

if (!result.success) {
  for (const log of result.logs) console.error(log)
  process.exit(1)
}

for (const output of result.outputs) {
  if (!output.path.endsWith('.js')) continue
  let contents = await Bun.file(output.path).text()
  if (contents.includes('react/jsx-dev-runtime') || /\bjsxDEV\b/.test(contents)) {
    console.error(`Production JSX guard failed in ${path.relative(rootDir, output.path)}`)
    process.exit(1)
  }
  const directiveRe = /^[ \t]*['"]use client['"];?[ \t]*\r?\n?/gm
  if (directiveRe.test(contents)) {
    const stripped = contents.replace(directiveRe, '')
    contents = `"use client";\n${stripped}`
    fs.writeFileSync(output.path, contents, 'utf8')
  }
}

// Build CLI bin + compiled build-assets script
const binResult = await Bun.build({
  entrypoints: [path.join(rootDir, 'bin', 'pascal-mit-assets.ts')],
  outdir: path.join(distDir, 'bin'),
  target: 'bun',
  format: 'esm',
  external: ['sharp', 'three', 'three/*', 'ktx-parse', '@pascal-app/*'],
  throw: false,
})
if (!binResult.success) {
  for (const log of binResult.logs) console.error(log)
  process.exit(1)
}

const buildScriptResult = await Bun.build({
  entrypoints: [path.join(rootDir, 'scripts', 'build-assets.ts')],
  outdir: path.join(distDir, 'scripts'),
  target: 'bun',
  format: 'esm',
  external: ['sharp', 'three', 'three/*', 'ktx-parse', '@pascal-app/*'],
  throw: false,
})
if (!buildScriptResult.success) {
  for (const log of buildScriptResult.logs) console.error(log)
  process.exit(1)
}

const tscProc = Bun.spawnSync(
  [path.join(rootDir, 'node_modules', '.bin', 'tsc'), '-p', path.join(rootDir, 'tsconfig.build.json')],
  { cwd: rootDir, stdout: 'inherit', stderr: 'inherit' },
)
if (tscProc.exitCode !== 0) {
  process.exit(tscProc.exitCode ?? 1)
}

console.log(`Built ${result.outputs.length} ESM library outputs + CLI bin + .d.ts declarations into dist/.`)
