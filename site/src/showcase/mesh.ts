import { indexedNormals } from 'slop3.js/geometry'
import type { MeshTemplate } from 'slop3.js/geometry/loft'
import type { Point3 } from 'slop3.js/frustum'

export type Shape = {
  positions: Float32Array
  normals: Float32Array | Int8Array
  indices: Uint32Array
  uv?: Float32Array
  colors?: Uint8Array
}

export const finish = {
  enamel: 0, marble: 1, steel: 2, glass: 3, grille: 4, logo: 5,
  agate: 6, metal: 7, voxel: 8, circuit: 9,
} as const

type Finish = typeof finish[keyof typeof finish]
const origin: Point3 = [0, 0, 0]

/** Strip palette IDs from a loft or sweep before computing its smooth normals. */
export function smooth({ points, triangles }: MeshTemplate): Shape {
  const positions = new Float32Array(points)
  const indices = new Uint32Array(triangles.filter((_, i) => i % 4 !== 3))
  return { positions, indices, normals: indexedNormals(positions, indices) }
}

/** Combine static geometry into a single indexed draw. Anchors drive separation in the vertex shader. */
export class Model {
  private readonly vertices: number[] = []
  private readonly indices: number[] = []

  add(mesh: Shape, tint: number, surface: Finish = finish.enamel, center = origin, anchor = origin) {
    const first = this.vertices.length / 16
    const { positions, normals, uv, colors } = mesh
    const rgb = [tint >> 16, tint >> 8 & 255, tint & 255]
    for (let i = 0, j = 0; i < positions.length; i += 3, j += 2) {
      this.vertices.push(
        positions[i] + center[0], positions[i + 1] + center[1], positions[i + 2] + center[2], surface,
        normals[i], normals[i + 1], normals[i + 2], uv?.[j] ?? 0,
        ...anchor, uv?.[j + 1] ?? 0,
        (colors?.[i] ?? rgb[0]) / 255, (colors?.[i + 1] ?? rgb[1]) / 255, (colors?.[i + 2] ?? rgb[2]) / 255, 1,
      )
    }
    for (const index of mesh.indices) this.indices.push(first + index)
  }

  pack() {
    return { vertices: new Float32Array(this.vertices), indices: new Uint32Array(this.indices) }
  }
}

export type Mesh = ReturnType<Model['pack']>
