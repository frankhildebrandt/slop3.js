import { MeshBasicMaterial, SkinnedMesh, Vector3 } from 'three'
import { rig } from '../../examples/three-skeleton.js'
import type { DemoContext } from '../context.js'
import { path, type Point } from '../drawing.js'
import { still } from '../still.js'

export default function skeleton(demo: DemoContext) {
  const root = demo.slider('Base', -64, 64, 38), elbow = demo.slider('Hinge', -140, 140, -96)
  const grip = demo.slider('Gripper', -90, 90, 36)
  const mesh = new SkinnedMesh(undefined, new MeshBasicMaterial())
  const { bones, dispose } = rig(mesh)
  demo.onDispose(() => { dispose(); mesh.geometry.dispose(); mesh.material.dispose() })
  still(demo, [root, elbow, grip], (ctx, a, b, c) => {
    const point = (v: Vector3): Point => [v.x * 103, 20 - v.y * 103]
    bones.forEach((bone, i) => { bone.rotation.z = [a, b, c][i] * Math.PI / 180 })
    const pivots = bones.map(bone => point(bone.getWorldPosition(new Vector3())))
    ctx.lineCap = 'round'
    for (const [i, color] of ['#3585e8', '#75e2f8'].entries()) {
      path(ctx, pivots.slice(i, i + 2))
      ctx.lineWidth = 34 - i * 9
      ctx.strokeStyle = color
      ctx.stroke()
    }
    for (const sign of [-1, 1]) {
      path(ctx, [[0, 0], [.17, .2], [.16, .39], [.09, .49]].map(([x, y]) =>
        point(bones[2].localToWorld(new Vector3(sign * x, y, 0)))))
      ctx.strokeStyle = '#ffb84d'
      ctx.lineWidth = 10
      ctx.stroke()
    }
    for (const [i, p] of pivots.entries()) {
      ctx.fillStyle = '#0a1932'
      ctx.strokeStyle = '#f8dd99'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.arc(...p, 20 - 4 * i, 0, 2 * Math.PI)
      ctx.fill()
      ctx.stroke()
    }
    demo.stats({ Bones: bones.length, Hinge: b + '°', 'Tip rotation': a + b + c + '°' })
  })
}
