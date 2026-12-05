/**
 * Clean-room MIT procedural equirectangular golden-hour sunset HDRI synthesizer
 * and Radiance RGBE (`.hdr`) encoder.
 *
 * Purity invariant: ZERO imports from react, three, @pascal-app/*, next, or node:*.
 * Pure deterministic TypeScript math and typed arrays.
 */

export type SynthesizedHdri = {
  readonly width: number
  readonly height: number
  readonly rgb: Float32Array
}

const TWO_PI = Math.PI * 2
const DEG_TO_RAD = Math.PI / 180

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

// ---------------------------------------------------------------------------
// Deterministic Seamless 3D Value Noise & fBm (evaluated on 3D unit rays,
// guaranteeing mathematically zero seams at u = 0/1 and smooth zenith/nadir)
// ---------------------------------------------------------------------------

function hash3(ix: number, iy: number, iz: number): number {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 2147483647)
  h = (h ^ (h >>> 13)) >>> 0
  h = Math.imul(h, 1274126177) >>> 0
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function quintic(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10)
}

function valueNoise3D(x: number, y: number, z: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const iz = Math.floor(z)

  const fx = quintic(x - ix)
  const fy = quintic(y - iy)
  const fz = quintic(z - iz)

  const n000 = hash3(ix, iy, iz)
  const n100 = hash3(ix + 1, iy, iz)
  const n010 = hash3(ix, iy + 1, iz)
  const n110 = hash3(ix + 1, iy + 1, iz)
  const n001 = hash3(ix, iy, iz + 1)
  const n101 = hash3(ix + 1, iy, iz + 1)
  const n011 = hash3(ix, iy + 1, iz + 1)
  const n111 = hash3(ix + 1, iy + 1, iz + 1)

  const x00 = lerp(n000, n100, fx)
  const x10 = lerp(n010, n110, fx)
  const x01 = lerp(n001, n101, fx)
  const x11 = lerp(n011, n111, fx)

  const y0 = lerp(x00, x10, fy)
  const y1 = lerp(x01, x11, fy)

  return lerp(y0, y1, fz)
}

function fbm3D(x: number, y: number, z: number, octaves = 4): number {
  let sum = 0
  let amp = 0.5
  let freq = 1
  let norm = 0

  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoise3D(x * freq + o * 17.3, y * freq - o * 9.1, z * freq + o * 23.7)
    norm += amp
    amp *= 0.5
    freq *= 2.04
  }
  return norm > 0 ? sum / norm : 0
}

/**
 * Henyey-Greenstein phase function normalized so peak forward scatter is well-behaved.
 */
function henyeyGreenstein(cosTheta: number, g: number): number {
  const g2 = g * g
  const denom = Math.max(1e-4, 1 + g2 - 2 * g * cosTheta)
  return (1 - g2) / (4 * Math.PI * denom * Math.sqrt(denom))
}

// ---------------------------------------------------------------------------
// Procedural Sunset Sky Dome Synthesizer
// ---------------------------------------------------------------------------

/**
 * Synthesize a seamless equirectangular warm golden-hour sunset HDRI dome.
 *
 * Orientation matches Radiance `-Y <height> +X <width>` (row 0 = zenith `+Y`,
 * row `height / 2` = horizon `0`, row `height - 1` = nadir `-Y`), matching
 * Three.js `HDRLoader` (`flipY: true`) and `EquirectangularReflectionMapping`.
 */
export function synthesizeSunsetHdri(width = 1024, height = 512): SynthesizedHdri {
  if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
    throw new RangeError(`Invalid HDRI dimensions: ${width}x${height}`)
  }

  const rgb = new Float32Array(width * height * 3)

  // Low golden-hour sun at elevation ~10 deg, azimuth ~215 deg
  const sunElevRad = 10 * DEG_TO_RAD
  const sunAzimRad = 215 * DEG_TO_RAD
  const sunCosEl = Math.cos(sunElevRad)
  const sunX = sunCosEl * Math.cos(sunAzimRad)
  const sunY = Math.sin(sunElevRad)
  const sunZ = sunCosEl * Math.sin(sunAzimRad)
  const sunHorizX = Math.cos(sunAzimRad)
  const sunHorizZ = Math.sin(sunAzimRad)

  // Precompute cos/sin lookup tables for longitude (u = x / width -> 0..2*PI)
  const cosPhi = new Float64Array(width)
  const sinPhi = new Float64Array(width)
  for (let x = 0; x < width; x++) {
    const phi = (x / width) * TWO_PI
    cosPhi[x] = Math.cos(phi)
    sinPhi[x] = Math.sin(phi)
  }

  for (let y = 0; y < height; y++) {
    const theta = ((y + 0.5) / height) * Math.PI // 0 = zenith, PI/2 = horizon, PI = nadir
    const dy = Math.cos(theta) // sin(lat): +1 at zenith, 0 at horizon, -1 at nadir
    const cosLat = Math.sin(theta) // 0 at poles, 1 at horizon

    const rowBase = y * width * 3

    for (let x = 0; x < width; x++) {
      const cPhi = cosPhi[x] ?? 1
      const sPhi = sinPhi[x] ?? 0
      const dx = cosLat * cPhi
      const dz = cosLat * sPhi

      const cosGamma = clamp(dx * sunX + dy * sunY + dz * sunZ, -1, 1)
      const sunAngle = Math.acos(cosGamma)

      // Azimuthal alignment toward the sunset (0 = anti-solar, 1 = toward sun)
      const horizDot = cPhi * sunHorizX + sPhi * sunHorizZ
      const sunSide = 0.5 + 0.5 * horizDot

      let r = 0
      let g = 0
      let b = 0

      // Compute sky color for the horizon/upper dome (also blended into slight sub-horizon haze)
      const elev = Math.max(0, dy)

      // 1. Multi-stop golden-hour Rayleigh atmospheric gradient
      // Zenith: deep twilight cobalt-blue
      const zenithR = 0.055
      const zenithG = 0.11
      const zenithB = 0.31

      // Mid-sky: soft sunset lavender / dusky violet
      const midR = lerp(0.22, 0.38, sunSide)
      const midG = lerp(0.2, 0.25, sunSide)
      const midB = lerp(0.38, 0.44, sunSide)

      // Lower sky: warm peach / coral apricot
      const peachR = lerp(0.55, 1.08, sunSide)
      const peachG = lerp(0.34, 0.52, sunSide)
      const peachB = lerp(0.42, 0.31, sunSide)

      // Horizon band: luminous golden-amber on sun side, rosy twilight Belt of Venus opposite
      const horizR = lerp(0.72, 1.72, sunSide)
      const horizG = lerp(0.42, 0.84, sunSide)
      const horizB = lerp(0.44, 0.32, sunSide)

      // Blend horizon -> peach -> lavender -> zenith smoothly with elevation
      const tLow = smoothstep(0.0, 0.14, elev)
      const tMid = smoothstep(0.1, 0.42, elev)
      const tTop = smoothstep(0.34, 0.92, elev)

      let skyR = lerp(horizR, peachR, tLow)
      let skyG = lerp(horizG, peachG, tLow)
      let skyB = lerp(horizB, peachB, tLow)

      skyR = lerp(skyR, midR, tMid)
      skyG = lerp(skyG, midG, tMid)
      skyB = lerp(skyB, midB, tMid)

      skyR = lerp(skyR, zenithR, tTop)
      skyG = lerp(skyG, zenithG, tTop)
      skyB = lerp(skyB, zenithB, tTop)

      // 2. Mie forward-scattering golden atmospheric halo
      const airMass = 1 / (elev + 0.16)
      const mieWide = henyeyGreenstein(cosGamma, 0.68) * clamp(airMass * 0.28, 0.18, 1.15)
      const mieTight = henyeyGreenstein(cosGamma, 0.9) * 0.14
      const corona = Math.exp(-Math.pow(sunAngle / 0.14, 2)) * 1.9

      skyR += mieWide * 2.2 + mieTight * 1.55 + corona * 1.05
      skyG += mieWide * 1.25 + mieTight * 0.98 + corona * 0.72
      skyB += mieWide * 0.48 + mieTight * 0.42 + corona * 0.34

      // 3. Seamless wispy golden-hour sunset clouds (evaluated on continuous 3D sky ray)
      if (dy > -0.02) {
        const cloudMask = smoothstep(0.03, 0.14, elev) * (1 - smoothstep(0.58, 0.92, elev))
        if (cloudMask > 1e-4) {
          const invProj = 1.65 / (elev + 0.34)
          const cx = dx * invProj
          const cy = elev * 2.2
          const cz = dz * invProj

          // Domain-warped wispy bands
          const warp = fbm3D(cx * 0.55 + 3.1, cy * 0.8, cz * 0.55 - 1.7, 3)
          const densityRaw = fbm3D(cx * 1.1 + warp * 0.9, cy * 1.35, cz * 1.1 - warp * 0.7, 4)
          const cloudCoverage = smoothstep(0.49, 0.76, densityRaw) * cloudMask * 0.58

          if (cloudCoverage > 1e-4) {
            // Sun-lit golden underside vs. cool mauve shadow side
            const rimLight = Math.pow(Math.max(0, cosGamma), 5)
            const cloudLit = clamp(sunSide * 0.75 + rimLight * 0.6, 0, 1.3)
            const cR = lerp(0.28, 1.55, Math.min(1, cloudLit)) + rimLight * 1.35
            const cG = lerp(0.21, 0.76, Math.min(1, cloudLit)) + rimLight * 0.78
            const cB = lerp(0.32, 0.42, Math.min(1, cloudLit)) + rimLight * 0.32

            skyR = lerp(skyR, cR, cloudCoverage)
            skyG = lerp(skyG, cG, cloudCoverage)
            skyB = lerp(skyB, cB, cloudCoverage)
          }
        }
      }

      // 4. Limb-darkened HDR solar disc (peaking ~18.0 linear luminance for crisp specular IBL)
      if (dy > -0.04) {
        const sunFadeBelowHorizon = smoothstep(-0.025, 0.015, dy)
        const disc = Math.exp(-Math.pow(sunAngle / 0.038, 2)) * sunFadeBelowHorizon
        const discCore = Math.exp(-Math.pow(sunAngle / 0.019, 2)) * sunFadeBelowHorizon
        const sunEnergy = disc * 10.5 + discCore * 3.8
        skyR += sunEnergy * 1.05
        skyG += sunEnergy * 0.82
        skyB += sunEnergy * 0.48
      }

      if (dy >= 0) {
        r = skyR
        g = skyG
        b = skyB
      } else {
        // 5. Warm architectural ground-bounce hemisphere (never pitch black)
        const depth = clamp(-dy, 0, 1)
        const groundNoise = (fbm3D(dx * 2.4, dy * 2.4, dz * 2.4, 3) - 0.5) * 0.14
        const bounceMod = 1 + groundNoise

        // Warm sunlit terracotta/sandstone haze near horizon -> grounded umber at nadir
        const nearR = lerp(0.38, 0.62, sunSide)
        const nearG = lerp(0.27, 0.4, sunSide)
        const nearB = lerp(0.22, 0.25, sunSide)

        const midGR = lerp(0.22, 0.31, sunSide)
        const midGG = lerp(0.17, 0.22, sunSide)
        const midGB = lerp(0.14, 0.16, sunSide)

        const nadirR = 0.13
        const nadirG = 0.105
        const nadirB = 0.092

        const tG1 = smoothstep(0.0, 0.35, depth)
        const tG2 = smoothstep(0.28, 1.0, depth)

        let gR = lerp(nearR, midGR, tG1)
        let gG = lerp(nearG, midGG, tG1)
        let gB = lerp(nearB, midGB, tG1)

        gR = lerp(gR, nadirR, tG2) * bounceMod
        gG = lerp(gG, nadirG, tG2) * bounceMod
        gB = lerp(gB, nadirB, tG2) * bounceMod

        // Soft atmospheric haze transition across the horizon (-0.06..0.0)
        const horizonBlend = smoothstep(0.0, 0.055, depth)
        r = lerp(skyR * 0.72, gR, horizonBlend)
        g = lerp(skyG * 0.72, gG, horizonBlend)
        b = lerp(skyB * 0.72, gB, horizonBlend)
      }

      const idx = rowBase + x * 3
      rgb[idx] = r > 0 && Number.isFinite(r) ? r : 0
      rgb[idx + 1] = g > 0 && Number.isFinite(g) ? g : 0
      rgb[idx + 2] = b > 0 && Number.isFinite(b) ? b : 0
    }
  }

  return { width, height, rgb }
}

// ---------------------------------------------------------------------------
// Radiance RGBE (.hdr) Encoder
// ---------------------------------------------------------------------------

function floatRgbToRgbe(
  rRaw: number,
  gRaw: number,
  bRaw: number,
  outR: Uint8Array,
  outG: Uint8Array,
  outB: Uint8Array,
  outE: Uint8Array,
  x: number,
): void {
  const r = Number.isFinite(rRaw) && rRaw > 0 ? rRaw : 0
  const g = Number.isFinite(gRaw) && gRaw > 0 ? gRaw : 0
  const b = Number.isFinite(bRaw) && bRaw > 0 ? bRaw : 0
  const maxVal = r >= g ? (r >= b ? r : b) : g >= b ? g : b

  if (maxVal < 1e-32) {
    outR[x] = 0
    outG[x] = 0
    outB[x] = 0
    outE[x] = 0
    return
  }

  const exp = Math.floor(Math.log2(maxVal)) + 1
  const eByte = clamp(exp + 128, 1, 255)
  const scale = Math.pow(2, 8 - (eByte - 128))

  outR[x] = clamp(Math.floor(r * scale), 0, 255)
  outG[x] = clamp(Math.floor(g * scale), 0, 255)
  outB[x] = clamp(Math.floor(b * scale), 0, 255)
  outE[x] = eByte
}

function encodeRleChannel(chan: Uint8Array, width: number, dst: Uint8Array, startPos: number): number {
  let pos = startPos
  let i = 0
  while (i < width) {
    const val = chan[i] ?? 0
    let runLen = 1
    while (i + runLen < width && runLen < 127 && (chan[i + runLen] ?? 0) === val) {
      runLen++
    }

    if (runLen >= 4) {
      dst[pos++] = 128 + runLen
      dst[pos++] = val
      i += runLen
    } else {
      const litStart = i
      let litLen = 0
      while (i < width && litLen < 127) {
        if (
          litLen > 0 &&
          i + 3 < width &&
          (chan[i] ?? 0) === (chan[i + 1] ?? 0) &&
          (chan[i] ?? 0) === (chan[i + 2] ?? 0) &&
          (chan[i] ?? 0) === (chan[i + 3] ?? 0)
        ) {
          break
        }
        i++
        litLen++
      }
      dst[pos++] = litLen
      for (let k = litStart; k < litStart + litLen; k++) {
        dst[pos++] = chan[k] ?? 0
      }
    }
  }
  return pos
}

/**
 * Encode linear float32 RGB pixels (`width * height * 3`) into a standard
 * Radiance RGBE `.hdr` file compatible with Three.js `HDRLoader` / `RGBELoader`,
 * Radiance tools, Blender, and ImageMagick.
 */
export function encodeRadianceRgbe(rgb: Float32Array, width: number, height: number): Uint8Array {
  if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
    throw new RangeError(`Invalid HDRI dimensions: ${width}x${height}`)
  }
  if (rgb.length < width * height * 3) {
    throw new RangeError(`RGB buffer too small: got ${rgb.length}, expected >= ${width * height * 3}`)
  }

  const headerStr =
    '#?RADIANCE\n' +
    'FORMAT=32-bit_rle_rgbe\n' +
    'SOFTWARE=@kruschdev/pascal-plugin-mit-assets (MIT)\n' +
    'GAMMA=1.0\n' +
    'EXPOSURE=1.0\n' +
    '\n' +
    `-Y ${height} +X ${width}\n`

  const headerLen = headerStr.length
  const useRle = width >= 8 && width <= 0x7fff

  const rowR = new Uint8Array(width)
  const rowG = new Uint8Array(width)
  const rowB = new Uint8Array(width)
  const rowE = new Uint8Array(width)

  if (!useRle) {
    // Radiance spec requires uncompressed flat scanlines when width < 8 or > 32767
    const out = new Uint8Array(headerLen + width * height * 4)
    for (let i = 0; i < headerLen; i++) {
      out[i] = headerStr.charCodeAt(i) & 0x7f
    }
    let pos = headerLen
    for (let y = 0; y < height; y++) {
      const rowOffset = y * width * 3
      for (let x = 0; x < width; x++) {
        const idx = rowOffset + x * 3
        floatRgbToRgbe(
          rgb[idx] ?? 0,
          rgb[idx + 1] ?? 0,
          rgb[idx + 2] ?? 0,
          rowR,
          rowG,
          rowB,
          rowE,
          x,
        )
        out[pos++] = rowR[x] ?? 0
        out[pos++] = rowG[x] ?? 0
        out[pos++] = rowB[x] ?? 0
        out[pos++] = rowE[x] ?? 0
      }
    }
    return out
  }

  // Worst-case RLE size per scanline: 4 header bytes + 4 channels * (width + ceil(width/127) + 1)
  const maxBytesPerChannel = width + Math.ceil(width / 127) + 2
  const maxTotalBytes = headerLen + height * (4 + 4 * maxBytesPerChannel)
  const buf = new Uint8Array(maxTotalBytes)

  for (let i = 0; i < headerLen; i++) {
    buf[i] = headerStr.charCodeAt(i) & 0x7f
  }

  let pos = headerLen
  const widthHi = (width >> 8) & 0xff
  const widthLo = width & 0xff

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width * 3
    for (let x = 0; x < width; x++) {
      const idx = rowOffset + x * 3
      floatRgbToRgbe(
        rgb[idx] ?? 0,
        rgb[idx + 1] ?? 0,
        rgb[idx + 2] ?? 0,
        rowR,
        rowG,
        rowB,
        rowE,
        x,
      )
    }

    // Standard Radiance new-style RLE scanline marker
    buf[pos++] = 0x02
    buf[pos++] = 0x02
    buf[pos++] = widthHi
    buf[pos++] = widthLo

    pos = encodeRleChannel(rowR, width, buf, pos)
    pos = encodeRleChannel(rowG, width, buf, pos)
    pos = encodeRleChannel(rowB, width, buf, pos)
    pos = encodeRleChannel(rowE, width, buf, pos)
  }

  return buf.slice(0, pos)
}
