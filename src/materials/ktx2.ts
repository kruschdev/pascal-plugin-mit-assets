/* Clean-room MIT Khronos KTX2 RGBA8 encoder compatible with Three.js KTX2Loader (WebGL & WebGPU). */

import {
  KHR_DF_CHANNEL_RGBSDA_ALPHA,
  KHR_DF_CHANNEL_RGBSDA_BLUE,
  KHR_DF_CHANNEL_RGBSDA_GREEN,
  KHR_DF_CHANNEL_RGBSDA_RED,
  KHR_DF_FLAG_ALPHA_STRAIGHT,
  KHR_DF_KHR_DESCRIPTORTYPE_BASICFORMAT,
  KHR_DF_MODEL_RGBSDA,
  KHR_DF_PRIMARIES_BT709,
  KHR_DF_SAMPLE_DATATYPE_LINEAR,
  KHR_DF_TRANSFER_LINEAR,
  KHR_DF_TRANSFER_SRGB,
  KHR_DF_VENDORID_KHRONOS,
  KHR_DF_VERSION,
  KHR_SUPERCOMPRESSION_NONE,
  KHR_SUPERCOMPRESSION_ZSTD,
  KTX2Container,
  VK_FORMAT_R8G8B8A8_SRGB,
  VK_FORMAT_R8G8B8A8_UNORM,
  write,
} from 'ktx-parse'

export const KTX2_WRITER_ID = '@kruschdev/pascal-plugin-mit-assets (MIT)'

export type ZstdCompressor = (bytes: Uint8Array) => Uint8Array

/**
 * Encodes an uncompressed RGBA8 pixel buffer into a spec-compliant Khronos KTX2 container
 * (`VK_FORMAT_R8G8B8A8_SRGB` or `VK_FORMAT_R8G8B8A8_UNORM`) compatible with Three.js
 * `KTX2Loader.createRawTexture()` in both WebGL and WebGPU.
 *
 * Accepts an optional browser-agnostic `compressZstd` callback so this module has zero `node:*` imports.
 */
export function encodeKtx2Rgba8(
  rgba: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  srgb: boolean,
  compressZstd?: ZstdCompressor,
): Uint8Array {
  if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
    throw new RangeError(`Invalid KTX2 dimensions: ${width}x${height}`)
  }

  const expectedByteLength = width * height * 4
  if (rgba.byteLength !== expectedByteLength) {
    throw new RangeError(
      `Invalid RGBA8 buffer byteLength: expected ${expectedByteLength} for ${width}x${height}, got ${rgba.byteLength}`,
    )
  }

  const rawBytes = new Uint8Array(rgba.buffer, rgba.byteOffset, rgba.byteLength)
  const useZstd = typeof compressZstd === 'function'
  const levelData = useZstd ? compressZstd(rawBytes) : rawBytes

  const container = new KTX2Container()
  container.vkFormat = srgb ? VK_FORMAT_R8G8B8A8_SRGB : VK_FORMAT_R8G8B8A8_UNORM
  container.typeSize = 1
  container.pixelWidth = width
  container.pixelHeight = height
  container.pixelDepth = 0
  container.layerCount = 0
  container.faceCount = 1
  container.supercompressionScheme = useZstd ? KHR_SUPERCOMPRESSION_ZSTD : KHR_SUPERCOMPRESSION_NONE
  container.globalData = null

  // Khronos KTX2 Data Format Descriptor (DFD) v2 Basic Format for RGBA8 (4 bytes/texel, 1x1x1x1 block).
  // `bitLength` is encoded as (bits - 1) = 7 per the Khronos DFD specification.
  // For sRGB formats, RGB channels use the sRGB transfer function while Alpha is linear.
  const alphaChannelType = srgb
    ? KHR_DF_CHANNEL_RGBSDA_ALPHA | KHR_DF_SAMPLE_DATATYPE_LINEAR
    : KHR_DF_CHANNEL_RGBSDA_ALPHA

  container.dataFormatDescriptor = [
    {
      vendorId: KHR_DF_VENDORID_KHRONOS,
      descriptorType: KHR_DF_KHR_DESCRIPTORTYPE_BASICFORMAT,
      versionNumber: KHR_DF_VERSION,
      descriptorBlockSize: 24 + 4 * 16,
      colorModel: KHR_DF_MODEL_RGBSDA,
      colorPrimaries: KHR_DF_PRIMARIES_BT709,
      transferFunction: srgb ? KHR_DF_TRANSFER_SRGB : KHR_DF_TRANSFER_LINEAR,
      flags: KHR_DF_FLAG_ALPHA_STRAIGHT,
      texelBlockDimension: [0, 0, 0, 0],
      bytesPlane: [4, 0, 0, 0, 0, 0, 0, 0],
      samples: [
        {
          bitOffset: 0,
          bitLength: 7,
          channelType: KHR_DF_CHANNEL_RGBSDA_RED,
          samplePosition: [0, 0, 0, 0],
          sampleLower: 0,
          sampleUpper: 255,
        },
        {
          bitOffset: 8,
          bitLength: 7,
          channelType: KHR_DF_CHANNEL_RGBSDA_GREEN,
          samplePosition: [0, 0, 0, 0],
          sampleLower: 0,
          sampleUpper: 255,
        },
        {
          bitOffset: 16,
          bitLength: 7,
          channelType: KHR_DF_CHANNEL_RGBSDA_BLUE,
          samplePosition: [0, 0, 0, 0],
          sampleLower: 0,
          sampleUpper: 255,
        },
        {
          bitOffset: 24,
          bitLength: 7,
          channelType: alphaChannelType,
          samplePosition: [0, 0, 0, 0],
          sampleLower: 0,
          sampleUpper: 255,
        },
      ],
    },
  ]

  container.keyValue = {
    KTXwriter: KTX2_WRITER_ID,
  }

  // `levels.length === 1` writes header `levelCount = 1`.
  container.levels = [
    {
      levelData,
      uncompressedByteLength: rawBytes.byteLength,
    },
  ]

  return write(container, { keepWriter: true })
}
