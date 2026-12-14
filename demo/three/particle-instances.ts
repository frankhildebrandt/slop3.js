import { BoxGeometry, Color, InstancedMesh, Matrix4, MeshBasicMaterial } from 'three'
import { confetti } from '../../examples/three-particle-instances.js'
import type { DemoContext } from '../context.js'
import { belowStats, still } from '../still.js'
import { solid } from './solid.js'

export default function instances(demo: DemoContext) {
  const time = demo.slider('Age (ms)', 140, 1310, 869)
  const speed = demo.slider('Spin', 0, 13, 4), yaw = demo.slider('Tilt', -32, 32, 9)
  const mesh = new InstancedMesh(new BoxGeometry(1.47, .74, .28), new MeshBasicMaterial(), 18)
  const matrix = new Matrix4(), color = new Color()
  demo.onDispose(() => {
    mesh.geometry.dispose()
    mesh.material.dispose()
    mesh.dispose()
  })
  still(demo, [time, speed, yaw], (ctx, ms, spin, angle) => {
    belowStats(ctx)
    confetti(mesh, spin)(ms / 1000)
    const hues: number[] = [], parts = []
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix)
      mesh.getColorAt(i, color)
      hues.push(color.getHSL({ h: 0, s: 0, l: 0 }).h * 360)
      parts.push(mesh.geometry.clone().applyMatrix4(matrix).translate(0, 0, -153))
    }
    solid(ctx, parts, hues, angle * Math.PI / 180)
    for (const part of parts) part.dispose()
    demo.stats({ Instances: mesh.count, Age: ms / 1000 + ' s', Draws: 1 })
  })
}
