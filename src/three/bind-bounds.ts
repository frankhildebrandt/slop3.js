import { Box3, Float32BufferAttribute, Mesh, Vector3 } from 'three'
import type { BufferAttribute, BufferGeometry, InterleavedBufferAttribute, SkinnedMesh } from 'three'

type Attribute = BufferAttribute | InterleavedBufferAttribute
interface Groups {
  indices: Attribute
  weights: Attribute
  indexVersion: number
  weightVersion: number
  vertices: Map<number, number[]>
}

const cache = new WeakMap<BufferGeometry, Groups>()
const version = (attribute: Attribute) => 'version' in attribute ? attribute.version : attribute.data.version

function dominantJoints(geometry: BufferGeometry) {
  const indices = geometry.getAttribute('skinIndex'), weights = geometry.getAttribute('skinWeight')
  if (!indices || !weights || indices.count !== geometry.getAttribute('position')?.count
    || weights.count !== indices.count || weights.itemSize !== indices.itemSize) {
    throw new RangeError('Expected matching skin indices, weights and positions.')
  }
  const saved = cache.get(geometry)
  const indexVersion = version(indices), weightVersion = version(weights)
  if (saved?.indices === indices && saved.weights === weights && saved.indexVersion === indexVersion
    && saved.weightVersion === weightVersion) return saved.vertices
  const groups = new Map<number, number[]>()
  for (let vertex = 0; vertex < indices.count; vertex++) {
    let strongest = 0
    for (let i = 1; i < weights.itemSize; i++) {
      if (weights.getComponent(vertex, i) > weights.getComponent(vertex, strongest)) strongest = i
    }
    const joint = indices.getComponent(vertex, strongest)
    const group = groups.get(joint)
    if (group) group.push(vertex)
    else groups.set(joint, [vertex])
  }
  cache.set(geometry, { indices, weights, indexVersion, weightVersion, vertices: groups })
  return groups
}

function fittedPositions(body: SkinnedMesh) {
  const position = body.geometry.getAttribute('position')
  if (!body.morphTargetInfluences?.some(weight => weight !== 0)) return position
  const fitted = new Float32BufferAttribute(new Float32Array(position.count * 3), 3)
  const point = new Vector3()
  for (let i = 0; i < position.count; i++) {
    Mesh.prototype.getVertexPosition.call(body, i, point)
    fitted.setXYZ(i, point.x, point.y, point.z)
  }
  return fitted
}

/** Measure an unposed skin. Create a fresh sampler after changing its morph weights or geometry. */
export class BindBounds {
  private readonly positions
  private readonly skeleton
  private readonly groups

  constructor(mesh: SkinnedMesh) {
    this.groups = dominantJoints(mesh.geometry)
    this.positions = fittedPositions(mesh)
    this.skeleton = mesh.skeleton
  }

  /** Select an inclusive height range by dominant joint, including all matching names. Return undefined for an empty slice. */
  bounds(joints: readonly string[], bottom: number, top: number, accepts?: (x: number, y: number, z: number) => boolean) {
    const box = new Box3(), point = new Vector3()
    for (const [index, bone] of this.skeleton.bones.entries()) {
      if (!joints.includes(bone.name)) continue
      for (const vertex of this.groups.get(index) ?? []) {
        point.fromBufferAttribute(this.positions, vertex)
        if (point.y < bottom || point.y > top || (accepts && !accepts(point.x, point.y, point.z))) continue
        box.expandByPoint(point)
      }
    }
    return box.isEmpty() ? undefined : box
  }
}
