import { Group, Mesh, type BufferGeometry, type Material } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

type Layout = 'original' | 'untextured'

function combine(parts: BufferGeometry[], layout: Layout) {
  if (!parts.length) throw new RangeError('Expected at least one geometry.')
  const expanded: BufferGeometry[] = []
  try {
    const faces = layout === 'original' ? parts : parts.map(part => {
      const geometry = part.index ? part.toNonIndexed() : part
      if (geometry !== part) expanded.push(geometry)
      return geometry.deleteAttribute('uv')
    })
    const merged = mergeGeometries(faces)
    if (!merged) throw new Error('Cannot merge incompatible geometry attributes.')
    return merged
  } finally {
    for (const part of expanded) part.dispose()
  }
}

/** Merge compatible parts and release the inputs, including on failure. */
export function joinParts(parts: BufferGeometry[]) {
  try {
    return combine(parts, 'original')
  } finally {
    for (const part of new Set(parts)) part.dispose()
  }
}

/** Collect static parts in model space. Each material reference becomes one mesh. */
export class Assembly {
  private readonly pieces = new Map<Material, BufferGeometry[]>()

  /** Transfer the geometry to the assembly. Materials always remain caller owned. */
  add(material: Material, geometry: BufferGeometry) {
    const parts = this.pieces.get(material)
    if (parts) parts.push(geometry)
    else this.pieces.set(material, [geometry])
  }

  /** Consume the batch. Untextured mode expands indices and removes UVs before merging. */
  build(layout: Layout = 'original') {
    const group = new Group()
    try {
      for (const [material, parts] of this.pieces) group.add(new Mesh(combine(parts, layout), material))
      return group
    } catch (error) {
      for (const mesh of group.children) (mesh as Mesh).geometry.dispose()
      throw error
    } finally {
      this.clear()
    }
  }

  /** Drop pending parts without creating meshes. */
  clear() {
    const unique = new Set<BufferGeometry>()
    for (const parts of this.pieces.values()) for (const part of parts) unique.add(part)
    this.pieces.clear()
    for (const part of unique) part.dispose()
  }
}
