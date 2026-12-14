import type { surfaceCavity } from './cavity.js'
import type { MeshTemplate } from './sections.js'

type XYZ = readonly [number, number, number]
type Color = { r: number, g: number, b: number }

export interface SculptTemplate extends MeshTemplate {
  /** Per-point brightness. A value of 128 leaves the linear color unchanged. */
  tones?: readonly number[]
}

export interface SculptSurface {
  positions: number[]
  normals: number[]
  colors: number[]
  cavity: number[]
}

interface SculptOptions {
  offset?: XYZ
  scale?: XYZ
  smooth?: boolean
  blendSwatches?: boolean
  /** Optionally evaluate a signed field on the indexed mesh before expansion. Implies smooth normals. */
  cavity?: typeof surfaceCavity
}

function checkTemplate({ points, triangles, tones }: SculptTemplate, palette: readonly Color[]) {
  const count = points.length / 3
  if (points.length % 3 || triangles.length % 4 || (tones && tones.length !== count)) {
    throw new RangeError('Expected XYZ points, ABC-swatch records and one tone per point if supplied.')
  }
  for (let i = 0; i < triangles.length; i++) {
    const index = triangles[i]
    if (!Number.isInteger(index) || index < 0 || index >= (i % 4 === 3 ? palette.length : count)) {
      throw new RangeError('Point or swatch index out of range.')
    }
  }
}

function normalize(v: Float64Array, i: number) {
  const x = v[i], y = v[i + 1], z = v[i + 2]
  const factor = 1 / (Math.sqrt(x * x + y * y + z * z) || 1)
  v[i] *= factor
  v[i + 1] *= factor
  v[i + 2] *= factor
}

function blend(template: SculptTemplate, palette: readonly Color[]) {
  const { triangles } = template
  const rgb = new Float64Array(template.points.length)
  const faces = new Uint32Array(rgb.length / 3)
  for (let i = 0; i < triangles.length; i += 4) {
    const color = palette[triangles[i + 3]]
    for (let k = i; k < i + 3; k++) {
      const j = triangles[k] * 3
      rgb[j] += color.r
      rgb[j + 1] += color.g
      rgb[j + 2] += color.b
      faces[triangles[k]]++
    }
  }
  for (let i = 0; i < rgb.length; i++) rgb[i] *= 1 / (faces[Math.floor(i / 3)] || 1)
  return rgb
}

/** Expand a palette mesh into unindexed triangles. Negative scales preserve the outside faces. */
export function sculpt(template: SculptTemplate, palette: readonly Color[], {
  offset = [0, 0, 0], scale = [1, 1, 1], smooth, blendSwatches, cavity,
}: SculptOptions = {}, out: SculptSurface = { positions: [], normals: [], colors: [], cavity: [] }) {
  checkTemplate(template, palette)
  const { points, triangles, tones } = template
  const mirrored = scale[0] * scale[1] * scale[2] < 0
  const p = new Float64Array(points.length)
  for (let i = 0; i < p.length; i++) p[i] = offset[i % 3] + scale[i % 3] * points[i]

  const rgb = blendSwatches ? blend(template, palette) : undefined
  const indexed = smooth || cavity
  const normals = new Float64Array(indexed ? p.length : triangles.length / 4 * 3)
  const second = mirrored ? 2 : 1, third = mirrored ? 1 : 2
  for (let i = 0; i < triangles.length; i += 4) {
    const a = triangles[i] * 3, b = triangles[i + second] * 3, c = triangles[i + third] * 3
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2]
    const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx
    if (indexed) {
      for (let k = i; k < i + 3; k++) {
        const j = triangles[k] * 3
        normals[j] += x
        normals[j + 1] += y
        normals[j + 2] += z
      }
    } else {
      const j = i / 4 * 3
      normals[j] = x
      normals[j + 1] = y
      normals[j + 2] = z
    }
  }
  for (let i = 0; i < normals.length; i += 3) normalize(normals, i)
  const field = cavity?.(p, normals, triangles, { stride: 4 })
  while (out.cavity.length < out.positions.length / 3) out.cavity.push(0)
  for (let i = 0; i < triangles.length; i += 4) {
    const color = palette[triangles[i + 3]]
    for (const index of [triangles[i], triangles[i + second], triangles[i + third]]) {
      const j = index * 3, n = indexed ? j : i / 4 * 3
      const tint = tones ? tones[index] / 128 : 1
      out.positions.push(p[j], p[j + 1], p[j + 2])
      out.normals.push(normals[n], normals[n + 1], normals[n + 2])
      if (rgb) out.colors.push(rgb[j] * tint, rgb[j + 1] * tint, rgb[j + 2] * tint)
      else out.colors.push(color.r * tint, color.g * tint, color.b * tint)
      out.cavity.push(field?.[index] ?? 0)
    }
  }
  return out
}
