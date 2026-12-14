import { Box3, BufferAttribute, BufferGeometry, Group, Mesh, Sphere, Vector3 } from 'three'
import type { Material } from 'three'
import type { TerrainRegion } from '../terrain/mesh.js'

interface Draws {
  indices: Uint32Array | Uint16Array
  regions: readonly TerrainRegion[]
}

type Attributes = Record<string, BufferAttribute> & { position: BufferAttribute }

/** Split an indexed triangle list into cullable meshes. Dispose their geometries together. The caller owns the material. */
export function regionGroup({ indices, regions }: Draws, attributes: Attributes, material: Material, drop = 0) {
  const entries = Object.entries(attributes)
  if (attributes.position.itemSize !== 3 || entries.some(([, a]) => a.count !== attributes.position.count) ||
      !Number.isFinite(drop) || drop < 0) throw new RangeError('Expected matching XYZ vertices and nonnegative drop.')
  const group = new Group()
  for (const { start, end, minX, maxX, minY, maxY, minZ, maxZ } of regions) {
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start >= end || end > indices.length ||
        start % 3 || end % 3 || ![minX, maxX, minY, maxY, minZ, maxZ].every(Number.isFinite) ||
        minX > maxX || minY > maxY || minZ > maxZ) throw new RangeError('Invalid triangle range or bounds.')
    const geometry = new BufferGeometry()
    for (const [name, attribute] of entries) geometry.setAttribute(name, attribute)
    geometry.setIndex(new BufferAttribute(indices.subarray(start, end), 1))
    const bounds = new Box3(new Vector3(minX, minY - drop, minZ), new Vector3(maxX, maxY, maxZ))
    geometry.boundingBox = bounds
    geometry.boundingSphere = bounds.getBoundingSphere(new Sphere())
    group.add(new Mesh(geometry, material))
  }
  return group
}
