# Specification: `@kruschdev/pascal-plugin-mit-assets`

Clean-room MIT asset replacement plugin & 1:1 drop-in `apps/editor/public/` generator solving `pascalorg/editor#1327`.

## 1. Clean-Room Provenance Invariant
- Zero third-party meshes, photographs, HDRI scans, or audio recordings.
- Only filenames, slugs, categories, `previewColor` hex hints, and bounding `dimensions: [w, h, d]` from Pascal's MIT-licensed TypeScript source (`catalog-items.tsx`, `material-library.ts`, `sfx-player.ts`, `sounds.ts`) are referenced as interface contracts.
- Every `.glb`, `.ktx2`, `.webp`, `.svg`, `.hdr`, and `.mp3` output is deterministically synthesized from MIT TypeScript code in this repository.

## 2. Frozen Submodule Contracts

### 2.1 Shared Manifest (`src/manifest.ts`)
- `MIT_ITEM_SPECS`: `readonly MitItemSpec[]` — all **155** item slugs (`145` in `apps/editor/public/items/*` + `10` extra `CATALOG_ITEMS` slugs).
  - Fields: `slug`, `catalogId`, `name`, `category` (`'furniture' | 'appliance' | 'bathroom' | 'kitchen' | 'outdoor' | 'architectural'`), `dimensions: readonly [number, number, number]` (`[widthM, heightM, depthM]`), `attachTo?: 'wall' | 'wall-side' | 'ceiling'`, `hasSurface?: boolean`, `inPublicItems: boolean`, `inCatalogItems: boolean`, `tags: readonly string[]`.
- `MIT_MATERIAL_SPECS`: `readonly MitMaterialSpec[]` — all **68** unique PBR material packs across 8 categories (`concrete`, `fabric`, `flooring`, `leather`, `metal`, `roofing`, `siding`, `wood`).
  - Fields: `id`, `category`, `pack`, `previewColor`, `pattern`, `ktx2Files: readonly string[]`, `webpFiles: readonly string[]`, `thumbFile: string`.
- `MIT_SFX_SPECS`: `readonly MitSfxSpec[]` — all **38** `.mp3` SFX cues (`audios/sfx/*.mp3`).
- `MIT_HDRI_SPEC`: `hdri/venice_sunset_1k.hdr` (`1024 x 512` Radiance RGBE).

### 2.2 Materials (`src/materials/`)
- `synthesizeMaterialPack(spec: MitMaterialSpec, size?: number): SynthesizedMaterialMaps`
  - Returns `{ width, height, albedo: Uint8ClampedArray, normal: Uint8ClampedArray, roughness: Uint8ClampedArray, ao: Uint8ClampedArray, metallic: Uint8ClampedArray }` (all seamless tileable RGBA8 buffers).
- `encodeKtx2Rgba8(rgba: Uint8Array | Uint8ClampedArray, width: number, height: number, srgb: boolean, compressZstd?: boolean): Uint8Array`
  - Produces Khronos KTX2 (`VK_FORMAT_R8G8B8A8_SRGB` or `VK_FORMAT_R8G8B8A8_UNORM`) compatible with Three.js `KTX2Loader` (`createRawTexture`) in both WebGL and WebGPU.
- Entry purity: `./materials` must have ZERO imports from `react`, `@pascal-app/editor`, `@pascal-app/viewer`, `next`, or `three`.

### 2.3 Audio SFX & HDRI (`src/sfx/`, `src/hdri/`)
- `synthesizeSfxPcm(cueName: string, sampleRate?: number): { samples: Float32Array; sampleRate: number; durationSec: number }`
- `encodeWavPcm16(samples: Float32Array, sampleRate: number): Uint8Array`
- `synthesizeSunsetHdri(width?: number, height?: number): { width: number; height: number; rgb: Float32Array }`
- `encodeRadianceRgbe(rgb: Float32Array, width: number, height: number): Uint8Array`
- Entry purity: `./sfx` and `./hdri` must have ZERO imports from `react`, `three`, `@pascal-app/*`, `next`, or `node:*`.

### 2.4 Parametric 3D CAD (`src/cad/`)
- `buildMitItemCad(slug: string, overrides?: { widthM?: number; heightM?: number; depthM?: number; accentHex?: number }): Group`
  - Always creates fresh `MeshStandardMaterial` instances per build (never caches global singletons).
  - Normalizes output `Group` via `Box3` so it sits cleanly grounded at `y = 0`, centered on `x = 0, z = 0`, matching exact target `[widthM, heightM, depthM]`.
- `renderFloorPlanSvg(slug: string, widthM: number, depthM: number): string`
  - Generates clean architectural 2D top-down plan SVG (`viewBox="0 0 128 128"`).
- Entry purity: `./cad` must have ZERO imports from `react`, `react-dom`, `@pascal-app/editor`, `next`, or `node:*`.

### 2.5 Pascal Plugin API v1 (`src/index.ts`, `src/render.ts`, `src/agent-tools.ts`, `src/agent-operations.ts`)
- `mitAssetsPlugin`: registers `mit-assets:item` node + InspectorExtension.
- `mitAssetsHostPanel`: browses/places all 155 MIT items, inspects 68 PBR materials & 38 SFX.
- `mitAssetsScheduleView`: live MIT Provenance & Commercial Readiness Audit view (flags external Supabase/unlicensed URLs in active scene).
- `mitAssetsChatExtension`: `/mit-audit`, `/mit-place`, `/mit-materials`.
- `configureMitAssetsViewer(baseUrl)`: configures `@pascal-app/viewer` (`assetsBaseUrl`, `sfxBaseUrl`).
- `buildMitCatalogItems(baseUrl)`: returns 112-item `CATALOG_ITEMS`-compatible array pointing to self-hosted MIT assets.

## 3. Verification Gates
1. `tsc --noEmit` passes with 0 errors.
2. `bun test src` passes 100% (unit tests for manifest coverage, all 155 CAD builders, all 68 PBR material packs + KTX2 round-trip, all 38 SFX PCM + WAV, HDRI RGBE format, plugin ops & audit).
3. `bun run check:render` passes all entry-boundary gates (including negative probe).
4. `bun run build` compiles production ESM + `.d.ts` into `dist/`.
5. `bun run build:assets` generates the full drop-in `out/public/` MIT asset pack (`items/`, `material/`, `audios/sfx/`, `hdri/`, `ASSETS.md`, `LICENSE`).
6. `bun run verify:assets` validates every generated `.glb` via Three.js `GLTFLoader`, every `.ktx2` via `ktx-parse` (`read`), every `.mp3` via `ffprobe`, and `venice_sunset_1k.hdr` via RGBE header parse.
