import { DataTexture, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat } from 'three'

type Pixels = Uint8Array | Uint8ClampedArray

interface DetailTile {
  width: number
  height: number
  density: number
  color: Pixels
  normal: Pixels
}

/** Wrap linear RGBA8 views without copying. Keep the backing storage alive and dispose both textures. */
export function detailTextures({ width, height, density, color, normal }: DetailTile) {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1
    || color.byteLength !== width * height * 4 || normal.byteLength !== color.byteLength) {
    throw new RangeError('Expected two equally sized RGBA8 images.')
  }
  if (!Number.isFinite(density) || density <= 0) throw new RangeError('Expected positive UV density.')

  function texture(pixels: Pixels) {
    const view = new Uint8Array(pixels.buffer, pixels.byteOffset, pixels.byteLength)
    const map = new DataTexture(view, width, height, RGBAFormat)
    map.wrapS = map.wrapT = RepeatWrapping
    map.minFilter = LinearMipmapLinearFilter
    map.generateMipmaps = true
    map.anisotropy = 4
    map.repeat.set(density, density)
    map.needsUpdate = true
    return map
  }

  return { map: texture(color), normalMap: texture(normal) }
}
