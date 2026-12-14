import { Sphere, Vector3 } from 'three'
import { grassPatch } from 'slop3.js/terrain/grass'
import { bladeGeometry } from 'slop3.js/three/blades'

/** Share indexed wind weights and the interleaved placement data with a pair of procedural draws. */
export function meadow() {
  let seed = 1521
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const rows: number[] = []
  for (let z = 0; z < 12; z++) for (let x = -24; x < 24; x++) {
    grassPatch(rows, { x, y: 0, z, count: 10, vigor: random(), scale: 1, style: random() }, random)
  }
  const geometry = bladeGeometry(new Float32Array(rows), 3, new Sphere(new Vector3(0, 0, 6), 26))
  const model: number[] = [], instances: number[] = []
  const { position, grassRoot, grassShape, grassType } = geometry.attributes
  for (const i of geometry.index!.array) model.push(position.getX(i), position.getY(i), 0, 0)
  for (let i = 0; i < geometry.instanceCount; i++) {
    instances.push(grassRoot.getX(i), grassRoot.getY(i), grassRoot.getZ(i), grassShape.getX(i),
      grassShape.getY(i), grassShape.getZ(i), grassType.getX(i), random())
  }
  geometry.dispose()
  return { model, instances }
}
