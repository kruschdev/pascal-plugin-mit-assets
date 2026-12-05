/**
 * Exhaustive binary verification gate for generated `out/public/` MIT asset pack:
 * 1. Parses EVERY `.glb` (155/155) via Three.js `GLTFLoader` and checks finite meshes & grounded bounds.
 * 2. Parses EVERY `.ktx2` (258/258) via `ktx-parse` (`read()`) + ZSTD decompress check.
 * 3. Validates EVERY `.mp3` (38/38) via `ffmpeg` decode probe.
 * 4. Validates `hdri/venice_sunset_1k.hdr` via Three.js `HDRLoader`.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import zlib from 'node:zlib'
import { KHR_SUPERCOMPRESSION_ZSTD, read as readKtx2 } from 'ktx-parse'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import {
  MIT_HDRI_SPEC,
  MIT_ITEM_SPECS,
  MIT_MATERIAL_SPECS,
  MIT_SFX_SPECS,
} from '../src/manifest'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const outDir = path.resolve(process.argv[2] ?? path.join(rootDir, 'out', 'public'))

let errors = 0
function fail(msg: string) {
  console.error(`FAIL: ${msg}`)
  errors += 1
}

// 1. Verify HDRI via Three.js HDRLoader
const hdriPath = path.join(outDir, MIT_HDRI_SPEC.path.replace(/^\/+/, ''))
if (!fs.existsSync(hdriPath)) {
  fail(`Missing HDRI: ${hdriPath}`)
} else {
  try {
    const buf = fs.readFileSync(hdriPath)
    const loader = new HDRLoader()
    const parsed = loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
    if (parsed.width !== MIT_HDRI_SPEC.width || parsed.height !== MIT_HDRI_SPEC.height) {
      fail(`HDRI size mismatch: got ${parsed.width}x${parsed.height}`)
    } else {
      console.log(`[OK] HDRI parsed by Three.js HDRLoader (${parsed.width}x${parsed.height})`)
    }
  } catch (e) {
    fail(`HDRLoader failed on ${hdriPath}: ${String(e)}`)
  }
}

// 2. Verify all 38 MP3s via ffmpeg null decode
const localFfmpeg = path.join(process.env.HOME ?? '', '.local', 'bin', 'ffmpeg')
const ffmpegBin = Bun.which('ffmpeg') ?? (fs.existsSync(localFfmpeg) ? localFfmpeg : null)
let mp3Ok = 0
if (!ffmpegBin) {
  fail('ffmpeg binary not found on PATH or ~/.local/bin/ffmpeg; cannot verify SFX MP3 decode.')
} else {
  for (const cue of MIT_SFX_SPECS) {
    const p = path.join(outDir, cue.path.replace(/^\/+/, ''))
    if (!fs.existsSync(p) || fs.statSync(p).size < 256) {
      fail(`Missing/tiny MP3: ${cue.path}`)
      continue
    }
    const proc = Bun.spawnSync([ffmpegBin, '-v', 'error', '-i', p, '-f', 'null', '-'])
    if (proc.exitCode !== 0) {
      fail(`Corrupt MP3 ${cue.path}: ${proc.stderr.toString()}`)
    } else {
      mp3Ok += 1
    }
  }
}
console.log(`[OK] SFX MP3 decode verified: ${mp3Ok}/${MIT_SFX_SPECS.length}`)

// 3. Verify all KTX2 & WebP material files
let ktxOk = 0
let webpOk = 0
for (const mat of MIT_MATERIAL_SPECS) {
  for (const rel of mat.ktx2Files) {
    const p = path.join(outDir, rel.replace(/^\/+/, ''))
    if (!fs.existsSync(p)) {
      fail(`Missing KTX2: ${rel}`)
      continue
    }
    try {
      const container = readKtx2(fs.readFileSync(p))
      const lvl = container.levels[0]
      if (!lvl) throw new Error('missing level 0')
      const raw =
        container.supercompressionScheme === KHR_SUPERCOMPRESSION_ZSTD
          ? zlib.zstdDecompressSync(lvl.levelData)
          : lvl.levelData
      const expectedBytes = container.pixelWidth * container.pixelHeight * 4
      if (raw.byteLength !== expectedBytes) {
        throw new Error(`byteLength ${raw.byteLength} !== ${expectedBytes}`)
      }
      ktxOk += 1
    } catch (e) {
      fail(`Invalid KTX2 ${rel}: ${String(e)}`)
    }
  }
  for (const rel of [...mat.webpFiles, mat.thumbFile]) {
    const p = path.join(outDir, rel.replace(/^\/+/, ''))
    if (!fs.existsSync(p) || fs.statSync(p).size < 64) {
      fail(`Missing/tiny WebP: ${rel}`)
    } else {
      const hdr = fs.readFileSync(p).subarray(0, 12).toString('ascii')
      if (!hdr.startsWith('RIFF') || !hdr.includes('WEBP')) {
        fail(`Invalid WebP header: ${rel}`)
      } else {
        webpOk += 1
      }
    }
  }
}
console.log(`[OK] Materials verified: ${ktxOk} KTX2 (ZSTD+header+byteLength) + ${webpOk} WebP`)

// 4. Verify all 155 GLBs via Three.js GLTFLoader
const gltfLoader = new GLTFLoader()
let glbOk = 0
for (const spec of MIT_ITEM_SPECS) {
  const glbPath = path.join(outDir, 'items', spec.slug, 'model.glb')
  const thumbPath = path.join(outDir, 'items', spec.slug, 'thumbnail.webp')
  const svgPath = path.join(outDir, 'items', spec.slug, 'floor-plan.svg')
  if (!fs.existsSync(glbPath) || !fs.existsSync(thumbPath) || !fs.existsSync(svgPath)) {
    fail(`Missing item files for ${spec.slug}`)
    continue
  }
  const buf = fs.readFileSync(glbPath)
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)
  try {
    const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
      gltfLoader.parse(ab, '', (g) => resolve(g), (e) => reject(e))
    })
    let meshCount = 0
    gltf.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) meshCount += 1
    })
    const box = new THREE.Box3().setFromObject(gltf.scene)
    const size = new THREE.Vector3()
    box.getSize(size)
    if (
      meshCount === 0 ||
      !Number.isFinite(size.x) ||
      !Number.isFinite(size.y) ||
      !Number.isFinite(size.z) ||
      size.x <= 0 ||
      size.y <= 0 ||
      size.z <= 0 ||
      !Number.isFinite(box.min.y) ||
      Math.abs(box.min.y) > 1e-2
    ) {
      fail(`Degenerate or ungrounded GLB bounds/meshes for ${spec.slug} (minY=${box.min.y})`)
    } else {
      glbOk += 1
    }
  } catch (e) {
    fail(`GLTFLoader failed for ${spec.slug}: ${String(e)}`)
  }
}
console.log(`[OK] 3D GLBs parsed by Three.js GLTFLoader: ${glbOk}/${MIT_ITEM_SPECS.length}`)

if (errors > 0) {
  console.error(`Asset verification FAILED with ${errors} error(s).`)
  process.exit(1)
}
console.log('ALL MIT ASSET PACK VERIFICATION GATES PASSED (0 errors).')
