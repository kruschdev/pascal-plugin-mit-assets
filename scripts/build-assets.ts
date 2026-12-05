/**
 * 1:1 Drop-In MIT Asset Pack Generator for Pascal Editor (`pascalorg/editor#1327`).
 *
 * Generates a complete, clean-room MIT `out/public/` directory containing:
 * - `items/<slug>/{model.glb, thumbnail.webp, floor-plan.svg}` (155 items)
 * - `material/<category>/<pack>/*.{ktx2,webp}` (68 PBR packs: 258 KTX2 + legacy WebP + 68 thumbs)
 * - `audios/sfx/*.mp3` (38 synthesized DSP SFX cues)
 * - `hdri/venice_sunset_1k.hdr` (1024x512 procedural Radiance RGBE sunset sky dome)
 * - `ASSETS.md` + `LICENSE`
 *
 * Usage: bun scripts/build-assets.ts [--out out/public] [--mat-size 512] [--only items|materials|sfx|hdri]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import zlib from 'node:zlib'
import sharp from 'sharp'
import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { buildMitItemCad, renderFloorPlanSvg, renderIsometricPreviewRgba } from '../src/cad/index'
import { encodeRadianceRgbe, synthesizeSunsetHdri } from '../src/hdri/index'
import {
  MIT_HDRI_SPEC,
  MIT_ITEM_SPECS,
  MIT_MATERIAL_SPECS,
  MIT_SFX_SPECS,
} from '../src/manifest'
import {
  encodeKtx2Rgba8,
  inferChannelFromFilename,
  synthesizeMaterialPack,
} from '../src/materials/index'
import { encodeWavPcm16, synthesizeSfxPcm } from '../src/sfx/index'
import { getMitItemSku, getMitMaterialSku, getSkuCrosswalkStats } from '../src/sku-crosswalk'

const rootDir = fileURLToPath(new URL('..', import.meta.url))

// Parse CLI flags
const VALID_ONLY = new Set(['items', 'materials', 'sfx', 'hdri'])
const args = process.argv.slice(2)
let outDir = path.join(rootDir, 'out', 'public')
let matSize = 512
let only: string | null = null
for (let i = 0; i < args.length; i++) {
  const a = args[i]
  if (a === '--out') {
    const val = args[i + 1]
    if (!val || val.startsWith('-')) throw new Error('Missing value for --out')
    outDir = path.resolve(val)
    i += 1
  } else if (a === '--mat-size') {
    const val = args[i + 1]
    if (!val || val.startsWith('-')) throw new Error('Missing value for --mat-size')
    const parsed = Number(val)
    if (!Number.isInteger(parsed) || parsed < 64 || parsed > 4096) {
      throw new Error(`Invalid --mat-size "${val}" (expected integer 64..4096)`)
    }
    matSize = parsed
    i += 1
  } else if (a === '--only') {
    const val = args[i + 1]
    if (!val || !VALID_ONLY.has(val)) {
      throw new Error(`Invalid --only "${val ?? ''}" (expected items|materials|sfx|hdri)`)
    }
    only = val
    i += 1
  } else {
    throw new Error(`Unknown CLI argument "${a}". Supported flags: --out <dir>, --mat-size <64..4096>, --only <items|materials|sfx|hdri>`)
  }
}

// Polyfill FileReader for GLTFExporter under Bun/Node
if (typeof globalThis.FileReader === 'undefined') {
  // @ts-expect-error minimal FileReader polyfill for headless GLTFExporter
  globalThis.FileReader = class {
    result: ArrayBuffer | null = null
    error: unknown = null
    onloadend: (() => void) | null = null
    onerror: ((err: unknown) => void) | null = null
    readAsArrayBuffer(blob: Blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf
          this.onloadend?.()
        })
        .catch((err) => {
          this.error = err
          this.onerror?.(err)
          this.onloadend?.()
        })
    }
  }
}

function ensureDir(filePath: string) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
}

function zstdCompress(bytes: Uint8Array): Uint8Array {
  return new Uint8Array(zlib.zstdCompressSync(bytes))
}

function exportGroupToGlb(group: THREE.Group): Promise<Uint8Array> {
  const exporter = new GLTFExporter()
  return new Promise((resolve, reject) => {
    exporter.parse(
      group,
      (res) => {
        if (res instanceof ArrayBuffer) {
          resolve(new Uint8Array(res))
        } else {
          reject(new Error('Expected binary GLB ArrayBuffer from GLTFExporter'))
        }
      },
      (err) => reject(err),
      { binary: true },
    )
  })
}

const t0 = performance.now()
fs.mkdirSync(outDir, { recursive: true })

let glbCount = 0
let glbBytes = 0
let ktx2Count = 0
let webpCount = 0
let sfxCount = 0
let hdriBytes = 0

// 1. HDRI
if (!only || only === 'hdri') {
  const hdri = synthesizeSunsetHdri(MIT_HDRI_SPEC.width, MIT_HDRI_SPEC.height)
  const rgbe = encodeRadianceRgbe(hdri.rgb, hdri.width, hdri.height)
  const dest = path.join(outDir, MIT_HDRI_SPEC.path.replace(/^\/+/, ''))
  ensureDir(dest)
  fs.writeFileSync(dest, rgbe)
  hdriBytes = rgbe.byteLength
  console.log(`[hdri] Wrote ${MIT_HDRI_SPEC.path} (${(hdriBytes / 1024).toFixed(1)} KB)`)
}

// 2. Audio SFX (38 MP3s via ffmpeg)
if (!only || only === 'sfx') {
  const localFfmpeg = path.join(process.env.HOME ?? '', '.local', 'bin', 'ffmpeg')
  const ffmpegBin = Bun.which('ffmpeg') ?? (fs.existsSync(localFfmpeg) ? localFfmpeg : null)
  if (!ffmpegBin) {
    throw new Error('ffmpeg binary not found on PATH or ~/.local/bin/ffmpeg; required to encode SFX MP3s.')
  }
  for (const cue of MIT_SFX_SPECS) {
    const pcm = synthesizeSfxPcm(cue.id, 44100)
    const wav = encodeWavPcm16(pcm.samples, pcm.sampleRate)
    const dest = path.join(outDir, cue.path.replace(/^\/+/, ''))
    ensureDir(dest)
    const proc = Bun.spawnSync(
      [
        ffmpegBin,
        '-y',
        '-loglevel',
        'error',
        '-f',
        'wav',
        '-i',
        'pipe:0',
        '-codec:a',
        'libmp3lame',
        '-b:a',
        '128k',
        '-ar',
        '44100',
        '-ac',
        '1',
        dest,
      ],
      { stdin: wav },
    )
    if (proc.exitCode !== 0) {
      throw new Error(`ffmpeg failed for ${cue.id}: ${proc.stderr.toString()}`)
    }
    sfxCount += 1
  }
  console.log(`[sfx] Synthesized ${sfxCount}/${MIT_SFX_SPECS.length} MP3 cues`)
}

// 3. PBR Materials (68 packs -> KTX2 + WebP + thumbs)
if (!only || only === 'materials') {
  for (const spec of MIT_MATERIAL_SPECS) {
    const maps = synthesizeMaterialPack(spec, matSize)
    const pickBuf = (channel: ReturnType<typeof inferChannelFromFilename>): Uint8ClampedArray => {
      switch (channel) {
        case 'normal':
          return maps.normal
        case 'roughness':
          return maps.roughness
        case 'ao':
          return maps.ao
        case 'metallic':
          return maps.metallic
        default:
          return maps.albedo
      }
    }

    for (const rel of spec.ktx2Files) {
      const ch = inferChannelFromFilename(rel)
      const buf = pickBuf(ch)
      const ktx = encodeKtx2Rgba8(buf, maps.width, maps.height, ch === 'albedo', zstdCompress)
      const dest = path.join(outDir, rel.replace(/^\/+/, ''))
      ensureDir(dest)
      fs.writeFileSync(dest, ktx)
      ktx2Count += 1
    }

    for (const rel of spec.webpFiles) {
      const ch = inferChannelFromFilename(rel)
      const buf = pickBuf(ch)
      const dest = path.join(outDir, rel.replace(/^\/+/, ''))
      ensureDir(dest)
      await sharp(Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength), {
        raw: { width: maps.width, height: maps.height, channels: 4 },
      })
        .webp({ quality: 84 })
        .toFile(dest)
      webpCount += 1
    }

    const thumbDest = path.join(outDir, spec.thumbFile.replace(/^\/+/, ''))
    ensureDir(thumbDest)
    await sharp(Buffer.from(maps.albedo.buffer, maps.albedo.byteOffset, maps.albedo.byteLength), {
      raw: { width: maps.width, height: maps.height, channels: 4 },
    })
      .resize(128, 128)
      .webp({ quality: 84 })
      .toFile(thumbDest)
    webpCount += 1
  }
  console.log(
    `[materials] Synthesized ${MIT_MATERIAL_SPECS.length} packs (${ktx2Count} KTX2 + ${webpCount} WebP @ ${matSize}px)`,
  )
}

// 4. 3D Items (155 GLBs + thumbnails + floor-plan SVGs)
if (!only || only === 'items') {
  for (const spec of MIT_ITEM_SPECS) {
    const group = buildMitItemCad(spec.slug)
    const glb = await exportGroupToGlb(group)
    const itemDir = path.join(outDir, 'items', spec.slug)
    fs.mkdirSync(itemDir, { recursive: true })
    fs.writeFileSync(path.join(itemDir, 'model.glb'), glb)
    glbCount += 1
    glbBytes += glb.byteLength

    // 2D architectural floor-plan SVG
    const planSvg = renderFloorPlanSvg(spec.slug, spec.dimensions[0], spec.dimensions[2])
    fs.writeFileSync(path.join(itemDir, 'floor-plan.svg'), planSvg, 'utf8')

    // Z-buffered 2x2 SSAA studio thumbnail WebP (256x256)
    const preview = renderIsometricPreviewRgba(group, 256)
    await sharp(Buffer.from(preview.rgba.buffer, preview.rgba.byteOffset, preview.rgba.byteLength), {
      raw: { width: preview.width, height: preview.height, channels: 4 },
    })
      .webp({ quality: 88 })
      .toFile(path.join(itemDir, 'thumbnail.webp'))
  }
  console.log(
    `[items] Exported ${glbCount}/${MIT_ITEM_SPECS.length} GLBs (${(glbBytes / 1024 / 1024).toFixed(2)} MB) + thumbnails + floor-plan SVGs`,
  )
}

// 5. Write LICENSE + ASSETS.md provenance report
const pkgRoot = fs.existsSync(path.join(rootDir, 'package.json'))
  ? rootDir
  : path.resolve(rootDir, '..')
const licensePath = path.join(pkgRoot, 'LICENSE')
if (!fs.existsSync(licensePath)) {
  throw new Error(`Missing package LICENSE at ${licensePath}`)
}
fs.writeFileSync(path.join(outDir, 'LICENSE'), fs.readFileSync(licensePath, 'utf8'), 'utf8')

const skuStats = getSkuCrosswalkStats()
const assetsMd = `# MIT Asset Provenance Notice (\`ASSETS.md\`)

> Clean-room MIT drop-in asset replacement pack addressing [pascalorg/editor#1327](https://github.com/pascalorg/editor/issues/1327).
> **License:** MIT (commercial SaaS use, modification, redistribution, and sublicensing explicitly permitted with standard MIT copyright notice).

## Summary

| Asset Group | Count | License | Provenance / Generator | Commercial SaaS Use |
|---|---:|---|---|---|
| \`items/*\` (3D Models, Thumbnails & Floor Plans) | ${MIT_ITEM_SPECS.length} | **MIT** | Clean-room procedural Three.js CAD builders (\`src/cad/\`) | Permitted (no attribution beyond MIT notice) |
| \`material/*\` (PBR Texture Packs: \`.ktx2\` + \`.webp\`) | ${MIT_MATERIAL_SPECS.length} packs | **MIT** | Clean-room procedural tileable noise/Voronoi/Sobel PBR synthesis (\`src/materials/\`) | Permitted |
| \`audios/sfx/*\` (UI, Editor, Door & Terrain Audio) | ${MIT_SFX_SPECS.length} \`.mp3\` | **MIT** | Clean-room procedural DSP Float32 synthesis encoded via \`ffmpeg\` (\`src/sfx/\`) | Permitted |
| \`hdri/venice_sunset_1k.hdr\` | 1 \`.hdr\` | **MIT** | Clean-room procedural Preetham-style Radiance RGBE sunset sky dome (\`src/hdri/\`) | Permitted |

## Real-World SKU & CSI MasterFormat BOM Crosswalk

- **Items matched:** ${skuStats.totalItems}/${MIT_ITEM_SPECS.length} (${skuStats.catalogLinkedItems} linked directly to \`@kruschdev/pascal-plugin-catalog\` verified SKUs)
- **Materials matched:** ${skuStats.totalMaterials}/${MIT_MATERIAL_SPECS.length} (${skuStats.catalogLinkedMaterials} linked directly to \`@kruschdev/pascal-plugin-catalog\` surface SKUs)

## Complete Asset Manifest

### 3D Items (\`items/<slug>/model.glb\`)

| Slug | Category | Dimensions (W×H×D m) | Matched Real SKU | Manufacturer | Est. Price | CSI | License |
|---|---|---|---|---|---:|---|---|
${MIT_ITEM_SPECS.map((s) => {
  const sku = getMitItemSku(s.slug)
  return `| \`${s.slug}\` | ${s.category} | ${s.dimensions.map((d) => d.toFixed(2)).join('×')} | \`${sku?.sku ?? '-'}\` | ${sku?.manufacturer ?? '-'} | $${(sku?.estUnitPriceUsd ?? 0).toFixed(2)} | ${sku?.csiDivision ?? '-'} | MIT |`
}).join('\n')}

### PBR Material Packs (\`material/<category>/<pack>/\`)

| Pack ID | Pattern | Preview | Matched Real SKU | Manufacturer | Est. Price | CSI | License |
|---|---|---|---|---|---:|---|---|
${MIT_MATERIAL_SPECS.map((m) => {
  const sku = getMitMaterialSku(m.id)
  return `| \`${m.id}\` | ${m.pattern} | \`${m.previewColor}\` | \`${sku?.sku ?? '-'}\` | ${sku?.manufacturer ?? '-'} | $${(sku?.estUnitPriceUsd ?? 0).toFixed(2)}/${sku?.unitOfMeasure ?? 'sqft'} | ${sku?.csiDivision ?? '-'} | MIT |`
}).join('\n')}

### Audio SFX (\`audios/sfx/\`)

${MIT_SFX_SPECS.map((s) => `- \`${s.path}\` (${s.group}${s.loop ? ', seamless loop' : ''}) — MIT procedural DSP`).join('\n')}

### Environment HDRI (\`hdri/\`)

- \`${MIT_HDRI_SPEC.path}\` (${MIT_HDRI_SPEC.width}×${MIT_HDRI_SPEC.height} Radiance RGBE) — MIT procedural sunset sky dome
`

fs.writeFileSync(path.join(outDir, 'ASSETS.md'), assetsMd, 'utf8')
if (!only && outDir === path.join(rootDir, 'out', 'public') && fs.existsSync(path.join(rootDir, 'package.json'))) {
  fs.writeFileSync(path.join(rootDir, 'ASSETS.md'), assetsMd, 'utf8')
}

const elapsed = ((performance.now() - t0) / 1000).toFixed(2)
console.log(`Done in ${elapsed}s -> ${outDir}`)
