import { BufferAttribute, type BufferGeometry, type Mesh } from 'three'

type Deltas = Readonly<Record<string, readonly [number, number, number]>>
type Sample = (x: number, y: number, z: number, index: number) => Deltas | undefined

/**
 * Replace relative position targets before creating meshes or uploading the geometry.
 * Allocate each channel on first use. An epsilon of zero keeps explicit zero channels.
 */
export function setRelativeMorphs(geometry: BufferGeometry, sample: Sample, epsilon = .00001) {
  if (!Number.isFinite(epsilon) || epsilon < 0) throw new RangeError('Expected a nonnegative tolerance.')
  const positions = geometry.getAttribute('position')
  if (!positions || positions.itemSize !== 3) throw new RangeError('Expected XYZ position attributes.')
  const channels = new Map<string, BufferAttribute>()
  for (let i = 0; i < positions.count; i++) {
    const offsets = sample(positions.getX(i), positions.getY(i), positions.getZ(i), i)
    if (!offsets) continue
    for (const [name, [x, y, z]] of Object.entries(offsets)) {
      if (Math.abs(x) < epsilon && Math.abs(y) < epsilon && Math.abs(z) < epsilon) continue
      let channel = channels.get(name)
      if (!channel) {
        channel = new BufferAttribute(new Float32Array(positions.count * 3), 3)
        channel.name = name
        channels.set(name, channel)
      }
      channel.setXYZ(i, x, y, z)
    }
  }
  geometry.morphTargetsRelative = true
  geometry.morphAttributes.position = Array.from(channels.values())
}

/** Update only named channels present on this mesh. Other influences keep their current weights. */
export function setMorphWeights(mesh: Mesh, weights: Readonly<Record<string, number>>) {
  const { morphTargetDictionary: names, morphTargetInfluences: values } = mesh
  if (!names || !values) return
  for (const [name, weight] of Object.entries(weights)) {
    if (Object.hasOwn(names, name)) values[names[name]] = weight
  }
}
