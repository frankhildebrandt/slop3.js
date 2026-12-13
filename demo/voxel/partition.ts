import { cubeFaces, SurfaceBuffer } from 'slop3.js/voxel/surfaces'
import type { VoxelSection } from 'slop3.js/voxel/sections'
import { island, key } from './island.js'

export const sectionSize = 4

/** Share neighbor tests across section boundaries while keeping all positions local. */
export function partition(treeCount = 12) {
  const blocks = island(treeCount, 0)
  const chunks = new Map<number, { x: number, y: number, z: number, mesh: SurfaceBuffer }>()
  const origin = (n: number) => Math.floor(n / sectionSize) * sectionSize
  for (const { x, y, z, color } of blocks.values()) {
    const id = key(origin(x), origin(y), origin(z))
    let chunk = chunks.get(id)
    if (!chunk) {
      chunk = { x: origin(x), y: origin(y), z: origin(z), mesh: new SurfaceBuffer(cubeFaces) }
      chunks.set(id, chunk)
    }
    const { mesh } = chunk
    const first = mesh.colors.length
    mesh.cuboid(x - chunk.x, y - chunk.y, z - chunk.z, [[0, 0, 0], [1, 1, 1]],
      ([dx, dy, dz]) => blocks.has(key(x + dx, y + dy, z + dz)) ? undefined : 0)
    for (let i = first; i < mesh.colors.length; i += 3) {
      mesh.colors[i] = color >> 16
      mesh.colors[i + 1] = color >> 8 & 255
      mesh.colors[i + 2] = color & 255
    }
  }
  const sections: VoxelSection[] = []
  for (const { x, y, z, mesh } of chunks.values()) {
    const surface = mesh.pack()
    if (surface) sections.push({ x, y, z, surface })
  }
  return sections
}

const palette = [
  [49, 104, 228], [58, 201, 199], [255, 187, 72], [239, 102, 108], [152, 109, 227], [107, 199, 122],
]

/** Assign different colors to adjacent sections without modifying the original mesh. */
export function colorSection({ x, y, z, surface }: VoxelSection): VoxelSection {
  const index = (x + 2 * y + 3 * z) / sectionSize
  const rgb = palette[(index % palette.length + palette.length) % palette.length]
  const colors = new Uint8Array(surface.colors.length)
  for (let i = 0; i < colors.length; i += 3) colors.set(rgb, i)
  return { x, y, z, surface: { ...surface, colors } }
}
