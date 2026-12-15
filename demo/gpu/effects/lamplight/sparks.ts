import { BufferAttribute, BufferGeometry } from 'three'
import { FireMotes } from 'slop3.js/geometry/fire-motes'
import { PointSprites } from 'slop3.js/three/point-sprites'
import type { Inputs } from '../stage.js'
import { instanceField } from '../vertex-field.js'

/** Serialize the shared Three.js attribute views once for the native WebGPU and WebGL 2 draws. */
export function sparks<R>(stage: Inputs<R>) {
  const groups = new FireMotes(12, (x,y,z,salt) => {
    const n = Math.sin(41.79*x + 117.4*y + z + salt)*8119.14
    return n - Math.floor(n)
  })
  for (let i = 0; i < 12; i++) groups.add([i,0,0], 'campfire')
  const points = new BufferGeometry()
  points.setAttribute('position', new BufferAttribute(groups.positions,3))
  points.setAttribute('shape', new BufferAttribute(groups.shapes,4))
  points.setDrawRange(0,groups.count)
  const sprites = new PointSprites(points)
  const quads = sprites.sync()
  const { position, center, shape } = quads.attributes
  const model: number[] = [], instances: number[] = []
  for (const i of quads.index!.array) model.push(position.getX(i),position.getY(i),0,0)
  for (let i=0;i<quads.instanceCount;i++) {
    instances.push(center.getX(i)-6,center.getY(i),center.getZ(i),i/groups.count,
      shape.getX(i),shape.getY(i),shape.getZ(i),shape.getW(i))
  }
  sprites.dispose()
  points.dispose()
  return instanceField(stage,model,instances)
}
