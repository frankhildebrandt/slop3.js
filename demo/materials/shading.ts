import { bakeMaterial, type Sampler } from 'slop3.js/materials'
import type { clothFinish } from 'slop3.js/materials/finishes'

export function maps(sampler: Sampler, normalStrength = 1) {
  return bakeMaterial(sampler, { width: 384, normalStrength, maps: ['color', 'normal', 'orm', 'emissive'] as const })
}

/** Tint a neutral finish and convert its surface parameters to the maps used by the presets. */
export function finishMaps(tile: ReturnType<typeof clothFinish>, dye: readonly number[]) {
  const color = tile.color.slice(), normal = tile.normal.slice()
  const orm = new Uint8ClampedArray(color.length)
  for (let i = 0; i < color.length; i += 4) {
    for (let c = 0; c < 3; c++) color[i + c] *= dye[c] / 255
    normal[i] = 128 + (normal[i] - 128) * tile.normalScale
    normal[i + 1] = 128 + (normal[i + 1] - 128) * tile.normalScale
    orm[i] = orm[i + 3] = 255
    orm[i + 1] = 255 * tile.roughness
    orm[i + 2] = 255 * tile.metalness
  }
  return { color, normal, orm, emissive: new Uint8ClampedArray(color.length) }
}
