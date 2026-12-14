import { LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping } from 'three'
import { expect, test } from 'vitest'
import { detailTextures } from '../src/three/detail-textures.js'

test('use the supplied subviews for linear repeat textures without copying neighboring bytes', () => {
  const bytes = new Uint8ClampedArray(24)
  const color = bytes.subarray(3, 11), normal = bytes.subarray(12, 20)
  const { map, normalMap } = detailTextures({ width: 2, height: 1, color, normal, density: 5 })
  color[1] = 130
  expect(map.image.data![1]).toBe(130)
  for (const [i, texture] of [map, normalMap].entries()) {
    expect(texture.image.data!.buffer).toBe(bytes.buffer)
    expect(texture.image.data!.byteOffset).toBe(i ? 12 : 3)
    expect(texture.image.data!.byteLength).toBe(8)
    expect(texture.repeat.toArray()).toEqual([5, 5])
    expect(texture.wrapS).toBe(RepeatWrapping)
    expect(texture.wrapT).toBe(RepeatWrapping)
    expect(texture.minFilter).toBe(LinearMipmapLinearFilter)
    expect(texture.generateMipmaps).toBe(true)
    expect(texture.anisotropy).toBe(4)
    expect(texture.colorSpace).toBe(NoColorSpace)
    expect(texture.version).toBeGreaterThan(0)
    texture.dispose()
  }
  expect(() => detailTextures({ width: 2, height: 2, color, normal, density: 5 })).toThrow(RangeError)
})
