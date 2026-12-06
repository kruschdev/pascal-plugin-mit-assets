// @ts-nocheck
/**
 * Renders the punchy ~85s X Launch Video (`1280x720 24fps H.264 + EBU R128 broadcast TTS`),
 * `1280x640` Social Preview PNG, and looping Showcase GIF for `@kruschdev/pascal-plugin-mit-assets` v0.1.0.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { mitAssetsAgentTools } from '../src/agent-tools'

const ROOT_DIR = fileURLToPath(new URL('..', import.meta.url))
const ASSETS_DIR = path.join(ROOT_DIR, 'assets')
const PUBLIC_DIR = path.join(ROOT_DIR, 'out', 'public')
const ITEMS_DIR = path.join(PUBLIC_DIR, 'items')
const THREE_ROOT = path.join(ROOT_DIR, 'node_modules', 'three')

const WORK_ROOT = process.env.X_LAUNCH_WORK_DIR || path.join(ROOT_DIR, '.x-launch-work')
const AUDIO_DIR = path.join(WORK_ROOT, 'audio')
const PROC_AUDIO_DIR = path.join(WORK_ROOT, 'audio_proc')
const STILLS_DIR = path.join(WORK_ROOT, 'stills')
const FRAMES_DIR = path.join(WORK_ROOT, 'frames')
const CLIPS_DIR = path.join(WORK_ROOT, 'clips')

const REF_SHOTS_DIR = process.env.MIT_ASSETS_SHOTS_DIR || ''
const LIVE_VIEWPORT_IMG = path.join(REF_SHOTS_DIR, 'live-editor-viewport-and-inspector.png')
const LIVE_BOM_IMG = path.join(REF_SHOTS_DIR, 'live-editor-audit-bom.png')
const CAD_AUDIT_IMG = path.join(REF_SHOTS_DIR, 'cad-visual-audit-after.png')
const FLOORPLANS_IMG = path.join(REF_SHOTS_DIR, 'floorplans-visual-audit-after.png')
const HDRI_SFX_IMG = path.join(REF_SHOTS_DIR, 'compare-hdri-sfx.png')
const MATERIALS_IMG = path.join(REF_SHOTS_DIR, 'compare-materials.png')

const OUT_MP4 = path.join(ASSETS_DIR, 'pascal-mit-assets-x-launch.mp4')
const OUT_GIF = path.join(ASSETS_DIR, 'demo-walkthrough.gif')
const OUT_SOCIAL = path.join(ASSETS_DIR, 'social-preview.png')
const COPY_DIR = process.env.X_LAUNCH_COPY_DIR || ''
const TEST_COUNT_LABEL = process.env.MIT_ASSETS_TEST_COUNT || '51/51'
const ASSERTION_COUNT_LABEL = process.env.MIT_ASSETS_ASSERTIONS || '2,011,194'

const FPS = 24
const W = 1280
const H = 720

for (const dir of [ASSETS_DIR, WORK_ROOT, AUDIO_DIR, PROC_AUDIO_DIR, STILLS_DIR, FRAMES_DIR, CLIPS_DIR]) {
  fs.mkdirSync(dir, { recursive: true })
}

function runFfmpeg(args: string[], label: string) {
  console.log(`[FFMPEG] ${label}`)
  execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', ...args], {
    stdio: ['ignore', 'inherit', 'inherit'],
  })
}

function probeDuration(filePath: string): number {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' },
  ).trim()
  const sec = Number(out)
  if (!Number.isFinite(sec) || sec <= 0) {
    throw new Error(`Invalid duration (${out}) for ${filePath}`)
  }
  return sec
}

function imgDataUri(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase()
  const mime = ext === '.webp' ? 'image/webp' : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png'
  return `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`
}

async function withManagedBrowser(
  fn: (browser: any) => Promise<void>,
  opts: { headless?: boolean; maxLifetimeMs?: number } = {},
) {
  const helperPath = process.env.KRUSCH_BROWSER_HELPER
  if (helperPath && fs.existsSync(helperPath)) {
    const mod = await import(helperPath)
    return mod.withBrowser(fn, opts)
  }
  const puppeteer = await import('puppeteer')
  const browser = await puppeteer.default.launch({
    headless: opts.headless ?? true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--use-gl=angle',
      '--use-angle=gl-egl',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
    ],
  })
  const killBrowser = () => {
    try {
      browser.process()?.kill('SIGKILL')
    } catch {}
  }
  process.on('SIGINT', killBrowser)
  process.on('SIGTERM', killBrowser)
  const timeoutMs = opts.maxLifetimeMs ?? 240_000
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        killBrowser()
        reject(new Error(`Browser session timed out after ${timeoutMs}ms`))
      }, timeoutMs)
    })
    return await Promise.race([fn(browser), timeoutPromise])
  } finally {
    if (timer !== undefined) clearTimeout(timer)
    process.off('SIGINT', killBrowser)
    process.off('SIGTERM', killBrowser)
    await browser.close().catch(() => {})
    killBrowser()
  }
}

const LIVE_STATS = {
  toolCount: mitAssetsAgentTools.tools.length,
  toolNames: mitAssetsAgentTools.tools.map((t) => t.name),
}
console.log('[STATS]', JSON.stringify(LIVE_STATS))

const BEATS = [
  {
    id: '01_hook_live',
    script:
      'I built a one-hundred-percent clean-room MIT asset replacement plugin for Pascal Editor, directly addressing issue thirteen-twenty-seven. Every 3D model, PBR texture, sound effect, and sky dome is synthesized from TypeScript with zero third-party binary assets.',
  },
  {
    id: '02_cad_models',
    script:
      'One hundred fifty-five parametric Three.js CAD models export cleanly to binary GLB, supersampled WebP thumbnails, and 2D architectural floor-plan SVGs. From vehicles, pianos, and pool tables to appliances, showers, and trees.',
  },
  {
    id: '03_pbr_plans',
    script:
      'Sixty-eight procedural PBR material packs generate tileable noise, Voronoi, Sobel normals, and ambient occlusion straight into ZSTD-compressed KTX2 and WebP, paired with crisp 2D architectural CAD plan symbols.',
  },
  {
    id: '04_sfx_hdri',
    script:
      'Thirty-eight UI, door, and ambient terrain sound effects synthesize deterministically from pure Float32 DSP into MP3, alongside a procedural golden-hour Radiance RGBE sunset sky dome.',
  },
  {
    id: '05_sku_bom_tools',
    script:
      'Every item and material maps to a real-world manufacturer SKU and CSI division for instant priced bills of materials, backed by six pure-Zod agent tools that can audit and swap an entire scene to commercial-safe MIT assets.',
  },
  {
    id: '06_outro',
    script:
      'Fifty-one tests and over two million assertions passing, seven-of-seven entry boundary gates clean, and one hundred percent MIT licensed on GitHub today.',
  },
]

// 1. Synthesize & normalize TTS narration with retry
const TTS_VOICE = process.env.TTS_VOICE || 'en-US-AndrewMultilingualNeural'
const beatAudios: { id: string; mp3Path: string; procPath: string; duration: number }[] = []
for (const beat of BEATS) {
  const mp3Path = path.join(AUDIO_DIR, `${beat.id}.mp3`)
  if (!fs.existsSync(mp3Path) || fs.statSync(mp3Path).size < 1000) {
    let lastErr: unknown = null
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        console.log(`[TTS] Synthesizing ${beat.id} (${TTS_VOICE}, attempt ${attempt})...`)
        execFileSync(
          'uvx',
          ['--from', 'edge-tts', 'edge-tts', '--voice', TTS_VOICE, '--rate=+3%', '--text', beat.script, '--write-media', mp3Path],
          { stdio: ['ignore', 'pipe', 'inherit'] },
        )
        if (fs.existsSync(mp3Path) && fs.statSync(mp3Path).size >= 1000) {
          lastErr = null
          break
        }
      } catch (err) {
        lastErr = err
        await Bun.sleep(2000 * attempt)
      }
    }
    if (lastErr) throw lastErr
  }
  const procPath = path.join(PROC_AUDIO_DIR, `${beat.id}.m4a`)
  runFfmpeg(
    [
      '-i',
      mp3Path,
      '-af',
      'aresample=48000,apad=pad_len=21600,loudnorm=I=-16:TP=-1.5:LRA=11',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-ac',
      '1',
      procPath,
    ],
    `Normalize audio ${beat.id}`,
  )
  const duration = probeDuration(procPath)
  beatAudios.push({ id: beat.id, mp3Path, procPath, duration })
  console.log(`[AUDIO] ${beat.id}: ${duration.toFixed(2)}s`)
}

// 2. Local static server for Three.js + GLBs
function resolveWithin(baseDir: string, rel: string): string | null {
  const clean = decodeURIComponent(rel).replace(/^\/+/, '')
  if (!clean || clean.includes('\0') || clean.includes('\\')) return null
  const full = path.resolve(baseDir, `.${path.sep}${clean}`)
  if (full === baseDir || !full.startsWith(baseDir + path.sep)) return null
  return full
}

const server = Bun.serve({
  port: 0,
  hostname: '127.0.0.1',
  fetch(req) {
    const url = new URL(req.url)
    if (url.pathname.startsWith('/three/')) {
      const full = resolveWithin(THREE_ROOT, url.pathname.slice('/three/'.length))
      if (full && fs.existsSync(full)) {
        return new Response(Bun.file(full), { headers: { 'content-type': 'application/javascript; charset=utf-8' } })
      }
    }
    if (url.pathname.startsWith('/items/')) {
      const full = resolveWithin(ITEMS_DIR, url.pathname.slice('/items/'.length))
      if (full && fs.existsSync(full)) {
        return new Response(Bun.file(full))
      }
    }
    return new Response('Not Found', { status: 404 })
  },
})
const BASE_URL = `http://127.0.0.1:${server.port}`

function turntableHtml(
  baseUrl: string,
  headerBadge: string,
  headerTitle: string,
  items: { id: string; label: string; sub: string; accent: string }[],
): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: ${W}px; height: ${H}px; overflow: hidden;
    background: radial-gradient(circle at 20% 10%, #162238 0%, #090e1a 70%);
    color: #f8fafc; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    display: flex; flex-direction: column; padding: 26px 34px 42px;
  }
  .top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
  .pill {
    padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em;
    background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(16, 185, 129, 0.5); color: #6ee7b7;
  }
  .title { font-size: 26px; font-weight: 800; letter-spacing: -0.02em; color: #f8fafc; }
  .grid { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); gap: 16px; }
  .card {
    position: relative; border-radius: 14px; overflow: hidden;
    background: linear-gradient(180deg, rgba(30, 41, 59, 0.72) 0%, rgba(15, 23, 42, 0.92) 100%);
    border: 1px solid rgba(148, 163, 184, 0.22);
    display: flex; flex-direction: column;
  }
  .stage { position: relative; flex: 1; width: 100%; height: 100%; }
  canvas { display: block; width: 100% !important; height: 100% !important; }
  .meta {
    position: absolute; left: 12px; right: 12px; bottom: 10px;
    background: rgba(9, 14, 26, 0.84); border: 1px solid rgba(148, 163, 184, 0.2);
    border-radius: 9px; padding: 7px 10px; display: flex; justify-content: space-between; align-items: center;
  }
  .name { font-size: 13px; font-weight: 700; color: #f8fafc; }
  .sub { font-size: 11px; font-weight: 700; }
</style>
<script type="importmap">
{
  "imports": {
    "three": "${baseUrl}/three/build/three.module.js",
    "three/addons/": "${baseUrl}/three/examples/jsm/"
  }
}
</script>
</head>
<body>
  <div class="top">
    <div class="title">${headerTitle}</div>
    <div class="pill">${headerBadge}</div>
  </div>
  <div class="grid" id="grid"></div>
  <script type="module">
    import * as THREE from 'three'
    import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

    const ITEMS = ${JSON.stringify(items)}
    const grid = document.getElementById('grid')
    const loader = new GLTFLoader()
    const scenes = []

    for (const item of ITEMS) {
      const card = document.createElement('div')
      card.className = 'card'
      card.innerHTML = '<div class="stage"></div><div class="meta"><span class="name">' + item.label + '</span><span class="sub" style="color:' + item.accent + '">' + item.sub + '</span></div>'
      grid.appendChild(card)
      const stage = card.querySelector('.stage')
      const rect = stage.getBoundingClientRect()
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
      renderer.setPixelRatio(1)
      renderer.setSize(Math.round(rect.width), Math.round(rect.height))
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.18
      stage.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(34, rect.width / rect.height, 0.05, 100)
      scene.add(new THREE.HemisphereLight(0xf0f9ff, 0x1e293b, 1.35))
      const key = new THREE.DirectionalLight(0xffffff, 1.8)
      key.position.set(4, 6, 5)
      scene.add(key)
      const rim = new THREE.DirectionalLight(0x38bdf8, 0.85)
      rim.position.set(-4, 3, -4)
      scene.add(rim)

      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(1.6, 36),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9, metalness: 0.05, transparent: true, opacity: 0.55 }),
      )
      floor.rotation.x = -Math.PI / 2
      scene.add(floor)

      const pivot = new THREE.Group()
      scene.add(pivot)

      const gltf = await loader.loadAsync('${baseUrl}/items/' + item.id + '/model.glb')
      const root = gltf.scene
      const box = new THREE.Box3().setFromObject(root)
      const size = box.getSize(new THREE.Vector3())
      const center = box.getCenter(new THREE.Vector3())
      const maxDim = Math.max(size.x, size.y, size.z, 0.1)
      const scale = 1.65 / maxDim
      root.scale.setScalar(scale)
      root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale)
      pivot.add(root)

      camera.position.set(0, 1.15, 2.75)
      camera.lookAt(0, (size.y * scale) * 0.42, 0)
      renderer.render(scene, camera)
      scenes.push({ renderer, scene, camera, pivot })
    }

    window.__setAngle = (rad) => {
      for (let i = 0; i < scenes.length; i++) {
        scenes[i].pivot.rotation.y = rad + i * 0.35
        scenes[i].renderer.render(scenes[i].scene, scenes[i].camera)
      }
    }
    window.__ready = true
  </script>
</body>
</html>`
}

function sfxHdriCardHtml(matUri: string, hdriUri: string): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: ${W}px; height: ${H}px; overflow: hidden;
    background: radial-gradient(circle at 80% 15%, #172554 0%, #090e1a 68%);
    color: #f8fafc; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    padding: 28px 34px 32px; display: flex; flex-direction: column; gap: 16px;
  }
  .top { display: flex; justify-content: space-between; align-items: center; }
  h1 { font-size: 28px; font-weight: 800; letter-spacing: -0.02em; }
  .pill {
    padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em;
    background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(16, 185, 129, 0.5); color: #6ee7b7;
  }
  .grid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 18px; min-height: 0; }
  .box {
    border-radius: 14px; overflow: hidden; background: #0f172a; border: 1px solid rgba(148, 163, 184, 0.25);
    display: flex; flex-direction: column;
  }
  .box-hdr { padding: 10px 14px; font-size: 13px; font-weight: 700; color: #7dd3fc; background: rgba(15, 23, 42, 0.95); border-bottom: 1px solid rgba(148, 163, 184, 0.18); }
  .box img { width: 100%; flex: 1; object-fit: contain; background: #0b1120; padding: 8px; }
</style>
</head>
<body>
  <div class="top">
    <h1>68 Procedural PBR Material Packs · 38 DSP SFX · Sunset HDRI</h1>
    <div class="pill">ZERO THIRD-PARTY TEXTURES OR RECORDINGS</div>
  </div>
  <div class="grid">
    <div class="box">
      <div class="box-hdr">68 PBR Packs (ZSTD KTX2 + WebP · 36 Tileable Patterns)</div>
      <img src="${matUri}" />
    </div>
    <div class="box">
      <div class="box-hdr">Preetham Golden-Hour HDRI + 38 Float32 DSP MP3 SFX Cues</div>
      <img src="${hdriUri}" />
    </div>
  </div>
</body>
</html>`
}

function dashboardHtml(): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: ${W}px; height: ${H}px; overflow: hidden;
    background: radial-gradient(circle at 80% 15%, #172554 0%, #090e1a 65%);
    color: #f8fafc; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    padding: 34px 42px 42px; display: flex; flex-direction: column; gap: 20px;
  }
  .hdr { display: flex; justify-content: space-between; align-items: center; }
  .pill {
    padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em;
    background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(16, 185, 129, 0.5); color: #6ee7b7;
  }
  h1 { font-size: 30px; font-weight: 800; letter-spacing: -0.02em; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
  .kpi {
    background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(148, 163, 184, 0.22);
    border-radius: 14px; padding: 18px 20px;
  }
  .kpi .num { font-size: 34px; font-weight: 800; color: #38bdf8; }
  .kpi .lbl { font-size: 13px; color: #94a3b8; margin-top: 4px; font-weight: 600; }
  .cols { display: grid; grid-template-columns: 1fr 1.1fr; gap: 18px; flex: 1; }
  .panel {
    background: rgba(15, 23, 42, 0.82); border: 1px solid rgba(148, 163, 184, 0.22);
    border-radius: 14px; padding: 20px 22px; display: flex; flex-direction: column; gap: 10px;
  }
  .panel h2 { font-size: 15px; font-weight: 700; color: #7dd3fc; text-transform: uppercase; letter-spacing: 0.06em; }
  .tool {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px;
    padding: 10px 12px; border-radius: 8px; background: rgba(30, 41, 59, 0.85);
    border: 1px solid rgba(16, 185, 129, 0.45); color: #6ee7b7;
  }
  .rule {
    display: flex; justify-content: space-between; align-items: center;
    padding: 10px 12px; border-radius: 8px; background: rgba(30, 41, 59, 0.72);
    font-size: 13px; border-left: 3px solid #38bdf8;
  }
  .rule b { color: #f8fafc; }
  .rule span { color: #94a3b8; font-size: 12px; }
</style>
</head>
<body>
  <div class="hdr">
    <h1>Commercial-Safe MIT Pack + Real-World SKU Pricing</h1>
    <div class="pill">PASCALORG/EDITOR #1327 · PASCAL-BOM/1.1</div>
  </div>
  <div class="kpis">
    <div class="kpi"><div class="num">155</div><div class="lbl">Clean-Room MIT .glb Models</div></div>
    <div class="kpi"><div class="num">68</div><div class="lbl">ZSTD KTX2 + WebP PBR Packs</div></div>
    <div class="kpi"><div class="num">38 + 1</div><div class="lbl">DSP MP3 SFX + Sunset HDRI</div></div>
    <div class="kpi"><div class="num">2.01M</div><div class="lbl">Verified Test Assertions</div></div>
  </div>
  <div class="cols">
    <div class="panel">
      <h2>${LIVE_STATS.toolCount} Pure-Zod Agent & MCP Tools</h2>
      ${LIVE_STATS.toolNames.map((n) => `<div class="tool">${n}</div>`).join('')}
    </div>
    <div class="panel">
      <h2>Drop-In & Plugin Architecture</h2>
      <div class="rule"><b>1:1 public/ Drop-In</b><span>bun run build:assets -> drop into apps/editor/public/</span></div>
      <div class="rule"><b>Zero External Fetches</b><span>Direct procedural Three.js plugin mode (mit-assets:item)</span></div>
      <div class="rule"><b>Real-SKU Crosswalk</b><span>All 155 items & 68 materials mapped to CSI + USD prices</span></div>
      <div class="rule"><b>7/7 Boundary Gates</b><span>./render, ./cad, ./materials, ./sfx, ./hdri strictly pure</span></div>
      <div class="rule" style="border-left-color:#10b981"><b>Full Binary Verification</b><span>GLTFLoader, HDRLoader, ktx-parse & ffmpeg decode PASS</span></div>
    </div>
  </div>
</body>
</html>`
}

function outroHtml(): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: ${W}px; height: ${H}px; overflow: hidden;
    background: radial-gradient(circle at 50% 30%, #172554 0%, #090e1a 72%);
    color: #f8fafc; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px;
    padding-bottom: 30px;
  }
  .pill {
    padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 700; letter-spacing: 0.1em;
    background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(16, 185, 129, 0.5); color: #6ee7b7;
  }
  h1 { font-size: 46px; font-weight: 800; letter-spacing: -0.025em; }
  .cmd {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 21px;
    padding: 16px 28px; border-radius: 12px; background: rgba(15, 23, 42, 0.92);
    border: 1px solid rgba(56, 189, 248, 0.45); color: #38bdf8;
    box-shadow: 0 18px 45px rgba(0, 0, 0, 0.45);
  }
  .badges { display: flex; gap: 14px; margin-top: 6px; }
  .b {
    padding: 9px 16px; border-radius: 10px; font-size: 14px; font-weight: 700;
    background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(16, 185, 129, 0.4); color: #6ee7b7;
  }
  .url { font-size: 18px; color: #94a3b8; font-weight: 600; margin-top: 8px; }
</style>
</head>
<body>
  <div class="pill">100% CLEAN-ROOM MIT · PASCALORG/EDITOR #1327</div>
  <h1>@kruschdev/pascal-plugin-mit-assets</h1>
  <div class="cmd">bun install && bun run build:assets && bun run verify:assets</div>
  <div class="badges">
    <div class="b">${TEST_COUNT_LABEL} Tests Passing</div>
    <div class="b">${ASSERTION_COUNT_LABEL} Assertions</div>
    <div class="b">155 MIT GLBs + 68 PBR</div>
    <div class="b">7/7 Boundary Gates</div>
  </div>
  <div class="url">github.com/kruschdev/pascal-plugin-mit-assets</div>
</body>
</html>`
}

function socialPreviewHtml(opts: { liveViewport: string; thumbs: { src: string; label: string }[]; liveBom: string }): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1280px; height: 640px; overflow: hidden;
    background: linear-gradient(155deg, #0b1120 0%, #0f172a 55%, #090e1a 100%);
    color: #f8fafc; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    padding: 26px 32px 22px; display: flex; flex-direction: column; justify-content: space-between;
  }
  .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
  .left-hdr { display: flex; flex-direction: column; gap: 8px; max-width: 820px; }
  .pill {
    display: inline-block; align-self: flex-start;
    padding: 5px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em;
    background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(16, 185, 129, 0.5); color: #6ee7b7;
  }
  h1 { font-size: 38px; font-weight: 800; letter-spacing: -0.025em; line-height: 1.05; }
  .desc { font-size: 15.5px; color: #cbd5e1; line-height: 1.38; }
  .right-pills { display: flex; flex-direction: column; gap: 8px; align-items: flex-end; }
  .rp-green {
    padding: 6px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 700;
    background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(16, 185, 129, 0.5); color: #6ee7b7;
  }
  .rp-blue {
    padding: 6px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 700;
    background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.45); color: #7dd3fc;
  }
  .cards { display: grid; grid-template-columns: 1.05fr 1fr 1.05fr; gap: 16px; height: 378px; margin-top: 10px; }
  .card {
    position: relative; border-radius: 14px; overflow: hidden;
    background: #0f172a; border: 1px solid rgba(148, 163, 184, 0.25);
  }
  .card > img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .mosaic {
    width: 100%; height: 100%; padding: 10px 10px 62px;
    display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(3, 1fr); gap: 7px;
    background: radial-gradient(circle at 50% 35%, #1e293b 0%, #0b1120 100%);
  }
  .tile {
    border-radius: 8px; overflow: hidden;
    background: #f1f5f9; border: 1px solid rgba(148, 163, 184, 0.25);
    display: flex; align-items: center; justify-content: center; padding: 3px;
  }
  .tile img { width: 100%; height: 100%; object-fit: contain; display: block; }
  .cap {
    position: absolute; left: 10px; right: 10px; bottom: 10px;
    background: rgba(9, 14, 26, 0.9); border: 1px solid rgba(148, 163, 184, 0.28);
    border-radius: 9px; padding: 8px 12px; font-size: 12.5px; line-height: 1.3; color: #e2e8f0;
  }
  .cap b { color: #6ee7b7; }
  .foot {
    display: flex; justify-content: space-between; align-items: center;
    font-size: 13.5px; color: #94a3b8; font-weight: 600; padding-top: 6px;
  }
  .foot .url { color: #7dd3fc; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
</style>
</head>
<body>
  <div class="top">
    <div class="left-hdr">
      <div class="pill">100% CLEAN-ROOM MIT · PASCALORG/EDITOR #1327</div>
      <h1>@kruschdev/pascal-plugin-mit-assets</h1>
      <div class="desc">Drop-in MIT asset replacement plugin &amp; static public/ pack generator: 155 parametric 3D GLBs, 68 KTX2 PBR material packs, 38 DSP SFX, sunset HDRI, and real-SKU CSI BOMs.</div>
    </div>
    <div class="right-pills">
      <div class="rp-green">${TEST_COUNT_LABEL} Tests · ${ASSERTION_COUNT_LABEL} Assertions</div>
      <div class="rp-blue">155 GLBs · 68 PBR · 38 SFX · 6 Agent Tools</div>
    </div>
  </div>
  <div class="cards">
    <div class="card">
      <img src="${opts.liveViewport}" style="object-position: 62% center;" />
      <div class="cap"><b>Live in Pascal Editor:</b> 155 MIT Items &amp; Real-SKU Pricing Inspector</div>
    </div>
    <div class="card">
      <div class="mosaic">
        ${opts.thumbs.map((t) => `<div class="tile"><img src="${t.src}" alt="${t.label}" /></div>`).join('')}
      </div>
      <div class="cap"><b>100% Synthesized From TS:</b> GLBs, 2D Floor-Plan SVGs &amp; PBR Packs</div>
    </div>
    <div class="card">
      <img src="${opts.liveBom}" style="object-position: 62% center;" />
      <div class="cap"><b>Commercial MIT Readiness:</b> Scene Audit &amp; pascal-bom/1.1 ($54.5K)</div>
    </div>
  </div>
  <div class="foot">
    <div>Zero Third-Party Meshes, Textures, HDRIs, or Audio · 7/7 Entry Boundary Gates</div>
    <div class="url">github.com/kruschdev/pascal-plugin-mit-assets</div>
  </div>
</body>
</html>`
}

const TURNTABLE_SETS = [
  {
    key: 'tt_hero',
    badge: '155 CLEAN-ROOM MIT .GLB MODELS · ZERO THIRD-PARTY MESHES',
    title: 'Hero Vehicles, Furniture, Recreation & Outdoor Models',
    frames: 60,
    items: [
      { id: 'tesla', label: 'Electric SUV (tesla)', sub: 'MIT GLB + SVG', accent: '#6ee7b7' },
      { id: '1967-chevrolet-camaro-moa24wsf', label: 'Classic Muscle Coupe', sub: 'MIT GLB + SVG', accent: '#6ee7b7' },
      { id: 'piano', label: 'Upright Acoustic Piano', sub: 'MIT GLB + SVG', accent: '#38bdf8' },
      { id: 'pool-table', label: 'Slate Billiards Table', sub: 'MIT GLB + SVG', accent: '#38bdf8' },
      { id: 'lounge-chair', label: 'Mid-Century Lounge + Ottoman', sub: 'MIT GLB + SVG', accent: '#38bdf8' },
      { id: 'patio-umbrella', label: 'Cantilever Patio Umbrella', sub: 'MIT GLB + SVG', accent: '#fbbf24' },
    ],
  },
  {
    key: 'tt_home',
    badge: 'APPLIANCES, BATH, MEP & ARCHITECTURAL FIXTURES',
    title: 'Kitchen, Bath, EV Charging & Architectural Assemblies',
    frames: 60,
    items: [
      { id: 'bathtub', label: 'Freestanding Soaking Tub', sub: 'MIT GLB + SVG', accent: '#38bdf8' },
      { id: 'stove', label: 'Slide-In Range & Oven', sub: 'MIT GLB + SVG', accent: '#38bdf8' },
      { id: 'coffee-machine', label: 'Espresso Coffee Machine', sub: 'MIT GLB + SVG', accent: '#fbbf24' },
      { id: 'ev-wall-charger', label: 'Level 2 EV Wall Charger', sub: 'MIT GLB + SVG', accent: '#6ee7b7' },
      { id: 'bunkbed', label: 'Timber Twin Bunk Bed', sub: 'MIT GLB + SVG', accent: '#38bdf8' },
      { id: 'stairs', label: 'Open-Riser Timber Stairs', sub: 'MIT GLB + SVG', accent: '#a78bfa' },
    ],
  },
]

const STILL_SFX_HDRI = path.join(STILLS_DIR, 'sfx-hdri-card.png')
const STILL_DASHBOARD = path.join(STILLS_DIR, 'v010-dashboard.png')
const STILL_OUTRO = path.join(STILLS_DIR, 'mit-outro.png')

try {
  await withManagedBrowser(
    async (browser) => {
      for (const tt of TURNTABLE_SETS) {
        const outDir = path.join(FRAMES_DIR, tt.key)
        fs.mkdirSync(outDir, { recursive: true })
        const lastFrame = path.join(outDir, `f_${String(tt.frames - 1).padStart(4, '0')}.jpg`)
        if (fs.existsSync(lastFrame)) {
          console.log(`[WEBGL] Reusing cached ${tt.key} (${tt.frames} frames)`)
          continue
        }
        console.log(`[WEBGL] Rendering ${tt.key} (${tt.frames} frames)...`)
        const ttPage = await browser.newPage()
        try {
          await ttPage.setViewport({ width: W, height: H, deviceScaleFactor: 1 })
          await ttPage.setContent(turntableHtml(BASE_URL, tt.badge, tt.title, tt.items), {
            waitUntil: 'domcontentloaded',
            timeout: 60_000,
          })
          await ttPage.waitForFunction(() => window.__ready === true, { timeout: 60_000 })
          for (let f = 0; f < tt.frames; f++) {
            const rad = (f / tt.frames) * Math.PI * 2
            await ttPage.evaluate((a) => window.__setAngle(a), rad)
            await ttPage.screenshot({ path: path.join(outDir, `f_${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 })
          }
        } finally {
          await ttPage.close().catch(() => {})
        }
      }

      const page = await browser.newPage()
      await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 })
      await page.setContent(sfxHdriCardHtml(imgDataUri(MATERIALS_IMG), imgDataUri(HDRI_SFX_IMG)), { waitUntil: 'load' })
      await page.screenshot({ path: STILL_SFX_HDRI })
      await page.setContent(dashboardHtml(), { waitUntil: 'load' })
      await page.screenshot({ path: STILL_DASHBOARD })
      await page.setContent(outroHtml(), { waitUntil: 'load' })
      await page.screenshot({ path: STILL_OUTRO })

      const socialThumbIds = [
        'tesla',
        '1967-chevrolet-camaro-moa24wsf',
        'piano',
        'pool-table',
        'lounge-chair',
        'patio-umbrella',
        'bathtub',
        'ev-wall-charger',
        'coffee-machine',
      ]
      const socialThumbs = socialThumbIds.map((id) => ({
        label: id,
        src: imgDataUri(path.join(ITEMS_DIR, id, 'thumbnail.webp')),
      }))
      await page.setViewport({ width: 1280, height: 640, deviceScaleFactor: 1 })
      await page.setContent(
        socialPreviewHtml({
          liveViewport: imgDataUri(LIVE_VIEWPORT_IMG),
          thumbs: socialThumbs,
          liveBom: imgDataUri(LIVE_BOM_IMG),
        }),
        { waitUntil: 'load' },
      )
      await page.screenshot({ path: OUT_SOCIAL })
      console.log(`[SOCIAL] Rendered ${OUT_SOCIAL}`)
    },
    { headless: true, maxLifetimeMs: 240_000 },
  )
} finally {
  server.stop(true)
}

function buildClipFromTurntable(ttKey: string, duration: number, outClip: string) {
  runFfmpeg(
    [
      '-stream_loop',
      '-1',
      '-framerate',
      String(FPS),
      '-i',
      path.join(FRAMES_DIR, ttKey, 'f_%04d.jpg'),
      '-t',
      duration.toFixed(3),
      '-vf',
      `scale=${W}:${H},format=yuv420p`,
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '18',
      '-r',
      String(FPS),
      outClip,
    ],
    `Encode turntable ${ttKey} (${duration.toFixed(2)}s)`,
  )
}

function buildClipFromStill(stillPath: string, duration: number, outClip: string, zoom = true) {
  const vf = zoom
    ? `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=#0b1120,scale=1440:810,zoompan=z='min(zoom+0.00035,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${Math.ceil(duration * FPS)}:s=${W}x${H}:fps=${FPS},format=yuv420p`
    : `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=#0b1120,format=yuv420p`
  runFfmpeg(
    [
      '-loop',
      '1',
      '-i',
      stillPath,
      '-t',
      duration.toFixed(3),
      '-vf',
      vf,
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '18',
      '-r',
      String(FPS),
      outClip,
    ],
    `Encode still ${path.basename(stillPath)} (${duration.toFixed(2)}s)`,
  )
}

const finalBeatClips: string[] = []

// Beat 1: Live Pascal Editor Viewport + Inspector
{
  const b = beatAudios[0]
  const raw = path.join(CLIPS_DIR, `${b.id}_raw.mp4`)
  const mux = path.join(CLIPS_DIR, `${b.id}_mux.mp4`)
  buildClipFromStill(LIVE_VIEWPORT_IMG, b.duration, raw, true)
  runFfmpeg(['-i', raw, '-i', b.procPath, '-c:v', 'copy', '-c:a', 'copy', '-shortest', mux], `Mux ${b.id}`)
  finalBeatClips.push(mux)
}

// Beat 2: 6-Up Hero Turntable (60%) + 36-Model Visual Audit Sheet (40%)
{
  const b = beatAudios[1]
  const d1 = b.duration * 0.6
  const d2 = b.duration - d1
  const p1 = path.join(CLIPS_DIR, `${b.id}_p1.mp4`)
  const p2 = path.join(CLIPS_DIR, `${b.id}_p2.mp4`)
  const raw = path.join(CLIPS_DIR, `${b.id}_raw.mp4`)
  const mux = path.join(CLIPS_DIR, `${b.id}_mux.mp4`)
  buildClipFromTurntable('tt_hero', d1, p1)
  buildClipFromStill(CAD_AUDIT_IMG, d2, p2, true)
  const listPath = path.join(CLIPS_DIR, `${b.id}_list.txt`)
  fs.writeFileSync(listPath, `file '${p1}'\nfile '${p2}'\n`)
  runFfmpeg(['-f', 'concat', '-safe', '0', '-i', listPath, '-c', 'copy', raw], `Concat ${b.id}`)
  runFfmpeg(['-i', raw, '-i', b.procPath, '-c:v', 'copy', '-c:a', 'copy', '-shortest', mux], `Mux ${b.id}`)
  finalBeatClips.push(mux)
}

// Beat 3: 6-Up Appliances/Bath Turntable (55%) + 2D Architectural Floor Plans (45%)
{
  const b = beatAudios[2]
  const d1 = b.duration * 0.55
  const d2 = b.duration - d1
  const p1 = path.join(CLIPS_DIR, `${b.id}_p1.mp4`)
  const p2 = path.join(CLIPS_DIR, `${b.id}_p2.mp4`)
  const raw = path.join(CLIPS_DIR, `${b.id}_raw.mp4`)
  const mux = path.join(CLIPS_DIR, `${b.id}_mux.mp4`)
  buildClipFromTurntable('tt_home', d1, p1)
  buildClipFromStill(FLOORPLANS_IMG, d2, p2, true)
  const listPath = path.join(CLIPS_DIR, `${b.id}_list.txt`)
  fs.writeFileSync(listPath, `file '${p1}'\nfile '${p2}'\n`)
  runFfmpeg(['-f', 'concat', '-safe', '0', '-i', listPath, '-c', 'copy', raw], `Concat ${b.id}`)
  runFfmpeg(['-i', raw, '-i', b.procPath, '-c:v', 'copy', '-c:a', 'copy', '-shortest', mux], `Mux ${b.id}`)
  finalBeatClips.push(mux)
}

// Beat 4: PBR Materials + DSP SFX + HDRI Card
{
  const b = beatAudios[3]
  const raw = path.join(CLIPS_DIR, `${b.id}_raw.mp4`)
  const mux = path.join(CLIPS_DIR, `${b.id}_mux.mp4`)
  buildClipFromStill(STILL_SFX_HDRI, b.duration, raw, false)
  runFfmpeg(['-i', raw, '-i', b.procPath, '-c:v', 'copy', '-c:a', 'copy', '-shortest', mux], `Mux ${b.id}`)
  finalBeatClips.push(mux)
}

// Beat 5: Live Pascal BOM Split View (50%) + Architecture Dashboard (50%)
{
  const b = beatAudios[4]
  const d1 = b.duration * 0.5
  const d2 = b.duration - d1
  const p1 = path.join(CLIPS_DIR, `${b.id}_p1.mp4`)
  const p2 = path.join(CLIPS_DIR, `${b.id}_p2.mp4`)
  const raw = path.join(CLIPS_DIR, `${b.id}_raw.mp4`)
  const mux = path.join(CLIPS_DIR, `${b.id}_mux.mp4`)
  buildClipFromStill(LIVE_BOM_IMG, d1, p1, true)
  buildClipFromStill(STILL_DASHBOARD, d2, p2, false)
  const listPath = path.join(CLIPS_DIR, `${b.id}_list.txt`)
  fs.writeFileSync(listPath, `file '${p1}'\nfile '${p2}'\n`)
  runFfmpeg(['-f', 'concat', '-safe', '0', '-i', listPath, '-c', 'copy', raw], `Concat ${b.id}`)
  runFfmpeg(['-i', raw, '-i', b.procPath, '-c:v', 'copy', '-c:a', 'copy', '-shortest', mux], `Mux ${b.id}`)
  finalBeatClips.push(mux)
}

// Beat 6: MIT Outro
{
  const b = beatAudios[5]
  const raw = path.join(CLIPS_DIR, `${b.id}_raw.mp4`)
  const mux = path.join(CLIPS_DIR, `${b.id}_mux.mp4`)
  buildClipFromStill(STILL_OUTRO, b.duration, raw, false)
  runFfmpeg(['-i', raw, '-i', b.procPath, '-c:v', 'copy', '-c:a', 'copy', '-shortest', mux], `Mux ${b.id}`)
  finalBeatClips.push(mux)
}

// Final concat
const masterList = path.join(CLIPS_DIR, 'master.txt')
fs.writeFileSync(masterList, finalBeatClips.map((p) => `file '${p}'`).join('\n') + '\n')
runFfmpeg(
  [
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    masterList,
    '-c:v',
    'libx264',
    '-preset',
    'medium',
    '-crf',
    '20',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    '-c:a',
    'aac',
    '-b:a',
    '128k',
    OUT_MP4,
  ],
  `Assemble final X Launch MP4 (${OUT_MP4})`,
)

// Showcase GIF (10s loop)
const gifParts = [
  { src: finalBeatClips[0], start: 1, dur: 2.5 },
  { src: finalBeatClips[1], start: 0.5, dur: 2.5 },
  { src: finalBeatClips[2], start: 0.5, dur: 2.5 },
  { src: finalBeatClips[4], start: 0.5, dur: 2.5 },
]
const gifClips: string[] = []
gifParts.forEach((gp, idx) => {
  const out = path.join(CLIPS_DIR, `gif_part_${idx}.mp4`)
  runFfmpeg(
    ['-ss', String(gp.start), '-t', String(gp.dur), '-i', gp.src, '-an', '-c:v', 'libx264', '-crf', '18', out],
    `Slice GIF part ${idx + 1}`,
  )
  gifClips.push(out)
})
const gifList = path.join(CLIPS_DIR, 'gif_list.txt')
fs.writeFileSync(gifList, gifClips.map((p) => `file '${p}'`).join('\n') + '\n')
const gifRaw = path.join(CLIPS_DIR, 'gif_raw.mp4')
runFfmpeg(['-f', 'concat', '-safe', '0', '-i', gifList, '-c', 'copy', gifRaw], 'Concat GIF source')
runFfmpeg(
  [
    '-i',
    gifRaw,
    '-vf',
    'fps=10,scale=800:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer',
    OUT_GIF,
  ],
  `Render showcase GIF (${OUT_GIF})`,
)

if (COPY_DIR && fs.existsSync(COPY_DIR)) {
  fs.copyFileSync(OUT_MP4, path.join(COPY_DIR, 'pascal-plugin-mit-assets-x-launch.mp4'))
  fs.copyFileSync(OUT_SOCIAL, path.join(COPY_DIR, 'pascal-plugin-mit-assets-social-preview.png'))
  console.log(`[COPY] Exported launch MP4 + social preview to ${COPY_DIR}`)
}

const totalSec = probeDuration(OUT_MP4)
const mp4Mb = (fs.statSync(OUT_MP4).size / (1024 * 1024)).toFixed(2)
const gifMb = (fs.statSync(OUT_GIF).size / (1024 * 1024)).toFixed(2)
console.log(`[DONE] MP4=${totalSec.toFixed(1)}s (${mp4Mb} MB), GIF=${gifMb} MB, Social=${OUT_SOCIAL}`)
