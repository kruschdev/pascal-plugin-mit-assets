/**
 * Entry boundary gate conforming to Pascal DECISIONS.md E-001/E-016:
 * 1. `./render` must bundle with ZERO imports from `@pascal-app/editor` or `next`.
 * 2. `./cad` must bundle with ZERO imports from `react`, `react-dom`, `@pascal-app/editor`, `next`, or `node:*`.
 * 3. `./materials` must bundle with ZERO imports from `react`, `three`, `@pascal-app/*`, `next`, or `node:*`.
 * 4. `./sfx` and `./hdri` must bundle with ZERO imports from `react`, `three`, `@pascal-app/*`, `next`, or `node:*`.
 * 5. `./agent-tools` and `./agent-operations` must bundle with ZERO imports from `three`, `react`, `@pascal-app/viewer`, or `@pascal-app/editor`.
 * 6. Negative probe: `.` (root entry) MUST reach `@pascal-app/editor`.
 */
import { fileURLToPath } from 'node:url'
import type { BunPlugin } from 'bun'

const root = fileURLToPath(new URL('..', import.meta.url))

type Hit = { specifier: string; importer: string }

async function checkForbidden(entry: string, pattern: RegExp): Promise<Hit[]> {
  const hits: Hit[] = []
  const gate: BunPlugin = {
    name: 'entry-boundary-gate',
    setup(build) {
      build.onResolve({ filter: pattern }, (args) => {
        hits.push({
          specifier: args.path,
          importer: args.importer.replace(root, ''),
        })
        return { path: args.path, external: true }
      })
    },
  }

  const result = await Bun.build({
    entrypoints: [`${root}${entry.replace(/^\.\//, '')}`],
    target: 'browser',
    format: 'esm',
    splitting: true,
    external: ['react', 'react-dom', 'three', 'zod', 'zustand', 'ktx-parse', '@pascal-app/*'],
    plugins: [gate],
    throw: false,
  })

  if (!result.success) {
    for (const log of result.logs) console.error(log)
    throw new Error(`Bundling ${entry} failed`)
  }
  return hits
}

const checks: Array<{ entry: string; label: string; pattern: RegExp }> = [
  { entry: 'src/render.ts', label: './render', pattern: /^(@pascal-app\/editor|next)(\/|$)/ },
  {
    entry: 'src/cad/index.ts',
    label: './cad',
    pattern: /^(react|react-dom|@pascal-app\/editor|next|node:)(\/|$)?/,
  },
  {
    entry: 'src/materials/index.ts',
    label: './materials',
    pattern: /^(react|react-dom|three|@pascal-app\/|next|node:)/,
  },
  {
    entry: 'src/sfx/index.ts',
    label: './sfx',
    pattern: /^(react|react-dom|three|@pascal-app\/|next|node:)/,
  },
  {
    entry: 'src/hdri/index.ts',
    label: './hdri',
    pattern: /^(react|react-dom|three|@pascal-app\/|next|node:)/,
  },
  {
    entry: 'src/agent-tools.ts',
    label: './agent-tools',
    pattern: /^(three|react|react-dom|@pascal-app\/viewer|@pascal-app\/editor|next)(\/|$)/,
  },
  {
    entry: 'src/agent-operations.ts',
    label: './agent-operations',
    pattern: /^(three|react|react-dom|@pascal-app\/viewer|@pascal-app\/editor|next)(\/|$)/,
  },
]

for (const c of checks) {
  const hits = await checkForbidden(c.entry, c.pattern)
  if (hits.length > 0) {
    console.error(`${c.label} (${c.entry}) violated entry boundary:`)
    for (const hit of hits) console.error(`  ${hit.importer} -> ${hit.specifier}`)
    process.exit(1)
  }
}

// Negative probe: root entry MUST reach @pascal-app/editor
const rootHits = await checkForbidden('src/index.ts', /^@pascal-app\/editor(\/|$)/)
if (rootHits.length === 0) {
  console.error('Negative probe failed: root entry src/index.ts did not import @pascal-app/editor.')
  process.exit(1)
}

console.log(`Passed ${checks.length}/7 entry boundary gates + negative probe.`)
