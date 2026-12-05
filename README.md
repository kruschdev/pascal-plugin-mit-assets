# `@kruschdev/pascal-plugin-mit-assets`

I built `@kruschdev/pascal-plugin-mit-assets` as a 100% clean-room MIT asset replacement plugin and static `apps/editor/public/` drop-in generator for Pascal Editor, directly addressing [pascalorg/editor#1327](https://github.com/pascalorg/editor/issues/1327) while tying every item and finish into real-world manufacturer SKUs, CSI MasterFormat pricing, and `pascal-bom/1.1` procurement schedules.

## What It Replaces (100% MIT From Source)

Every `.glb`, `.ktx2`, `.webp`, `.svg`, `.hdr`, and `.mp3` is deterministically synthesized from clean-room TypeScript code in this repository with zero third-party meshes, photo textures, HDRI scans, or recordings:

| Asset Group (`apps/editor/public/`) | Count | Generator | Output Format | License |
|---|---:|---|---|---|
| **3D Items (`items/*`)** | **155** (`145` public + `10` catalog-only; `111` GLB-backed `CATALOG_ITEMS`) | Procedural Three.js CAD builders (`src/cad/`) + 2×2 SSAA Z-buffered thumbnail rasterizer + 2D architectural CAD plan symbols | `model.glb`, `thumbnail.webp`, `floor-plan.svg` | MIT |
| **PBR Material Packs (`material/*`)** | **68 packs** across 8 categories (`36` tileable patterns) | Periodic value noise / fBM / Voronoi + Sobel normals + AO (`src/materials/`) | ZSTD-compressed RGBA8 `.ktx2` (`258` files) + legacy `.webp` + `_thumb.webp` | MIT |
| **Audio SFX (`audios/sfx/*`)** | **38 cues** (UI, editor, doors, seamless terrain loops, status chimes) | Deterministic Float32 DSP synthesis + `ffmpeg` (`src/sfx/`) | `128 kbps` mono `.mp3` | MIT |
| **Environment HDRI (`hdri/*`)** | **1 sky dome** (`venice_sunset_1k.hdr`) | Preetham-style golden-hour sunset dome (`src/hdri/`) | `1024 × 512` RLE Radiance RGBE `.hdr` | MIT |

## Real-World SKU Crosswalk & `pascal-bom/1.1` Pricing

Every single one of the **155** 3D items and **68** PBR material packs is mapped in `src/sku-crosswalk.ts` to a real-world manufacturer SKU, CSI MasterFormat division, unit of measure, and estimated USD price:

- **61 items** and **13 material packs** link directly to verified SKUs in [`@kruschdev/pascal-plugin-catalog`](https://github.com/kruschdev/pascal-plugin-catalog) (`733`-SKU SolidCraft B-Rep registry).
- Remaining consumer/lifestyle items map to grounded real-world SKUs so placed `mit-assets:item` nodes (and legacy Pascal `item` nodes) flow straight into `buildMitAssetsBom()`, `buildMitAssetsPascalBom()` (`pascal-bom/1.1`), and formula-safe RFC-4180 CSV exports (`formatMitAssetsBomCsv()`).

## Usage

### 1. Generate the 1:1 Drop-In `public/` MIT Asset Pack

```bash
bun install
bun run build:assets
bun run verify:assets
```

Copy `out/public/` over `apps/editor/public/` (or host it on your own CDN/R2 bucket) and point `@pascal-app/viewer` at it:

```ts
import { configureMitAssetsViewer, buildMitCatalogItems } from '@kruschdev/pascal-plugin-mit-assets'

configureMitAssetsViewer('https://assets.your-saas.com')
export const MIT_CATALOG_ITEMS = buildMitCatalogItems('https://assets.your-saas.com')
```

### 2. Register as a Pascal Editor Plugin (Zero External Asset Fetches)

```ts
import {
  mitAssetsPlugin,
  mitAssetsHostPanel,
  mitAssetsScheduleView,
  mitAssetsChatExtension,
} from '@kruschdev/pascal-plugin-mit-assets'
```

- **`.`**: `mitAssetsPlugin` (`mit-assets:item` procedural node + Inspector card showing live dimensions, finish, and real-world SKU/CSI pricing), `mitAssetsHostPanel`, `mitAssetsScheduleView` (commercial MIT readiness audit), `mitAssetsChatExtension`, `buildMitAssetsBom`, and `buildMitAssetsPascalBom`.
- **`./render`**: Strictly editor-free Three.js viewer plugin.
- **`./cad`**: React-free, editor-free 155-item procedural 3D builder registry.
- **`./materials`**: Pure browser-safe procedural PBR map & KTX2 encoder.
- **`./sfx`** & **`./hdri`**: Pure zero-dependency DSP audio & Radiance RGBE sky dome synthesizers.
- **`./agent-tools`** & **`./agent-operations`**: Headless MCP/editor tools (`mit_search_items`, `mit_list_materials`, `mit_audit_scene`, `mit_place_item`, `mit_replace_scene_items`, `mit_schedule_bom`).

## Verification

```bash
# TypeScript strict check + 51 unit tests + 7/7 entry boundary gates + production dist/ build
bun run check

# Full binary asset pack build + Three.js GLTFLoader, HDRLoader, ktx-parse & ffmpeg decode verification
bun run build:assets && bun run verify:assets
```

## License

MIT. See [LICENSE](./LICENSE) and [ASSETS.md](./ASSETS.md).
