import { bakeMaterial, type Sampler } from 'slop3.js/materials'
import { image } from './preview.js'

export function maps(sampler: Sampler, normalStrength = 1) {
  return bakeMaterial(sampler, { width: 384, normalStrength, maps: ['color', 'normal', 'orm', 'emissive'] as const })
}

/** Approximate a tilted studio light using the tangent-space normals and packed surface channels. */
export function illuminate({ color, normal, orm, emissive }: ReturnType<typeof maps>, angle: number) {
  const result = new Uint8ClampedArray(color.length)
  const x = .8 * Math.cos(angle), y = .8 * Math.sin(angle)
  for (let i = 0; i < color.length; i += 4) {
    const nx = normal[i] / 127.5 - 1, ny = normal[i + 1] / 127.5 - 1, nz = normal[i + 2] / 127.5 - 1
    const light = nx * x + ny * y + nz * .6
    const roughness = orm[i + 1] / 255, metal = orm[i + 2] / 255
    const diffuse = (.38 + .96 * Math.max(0, light)) * (orm[i] / 255)
    const half = Math.min(1, Math.max(0, (light + nz) / Math.sqrt(3.2)))
    const specular = half ** (8 + 64 * (1 - roughness)) * (1 - roughness)
    for (let c = i; c < i + 3; c++) {
      result[c] = color[c] * diffuse + specular * (110 + metal * color[c]) + emissive[c]
    }
    result[i + 3] = color[i + 3]
  }
  return image(result)
}
