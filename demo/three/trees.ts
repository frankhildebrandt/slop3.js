import { BufferAttribute, BufferGeometry, Matrix4, MeshBasicMaterial, Vector3 } from 'three'
import { canopy } from 'slop3.js/geometry/canopy'
import { lean } from '../../examples/three-trees.js'
import type { DemoContext } from '../context.js'
import { fitDiagram, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import type { Point } from '../drawing.js'
import { still } from '../still.js'
import { paintTree } from '../core/tree-faces.js'
import { coast } from '../studies/coast.js'
import { oval } from '../studies/paint.js'

export default function trees(demo: DemoContext) {
  const reach = demo.slider('Crown offset', -4, 4, 2.6, .1), depth = demo.slider('Root depth', 0, 4, 2, .1)
  const { positions, colors } = canopy({
    sides: 8, crown: [[.83, .6], [.9, 1.5], [1, .45]], trunk: [[0, .4], [.91, .25]],
    fronds: { base: [.9, .4], middle: [.97, 1.9], tip: [.76, 3.5], halfWidth: .7 },
  }, (h, leaf) => leaf ? [.16, h, .55] : [.9, .53, .23])
  const model = new BufferGeometry()
  model.setAttribute('position', new BufferAttribute(positions, 3))
  model.setAttribute('color', new BufferAttribute(colors, 3))
  const material = new MeshBasicMaterial({ vertexColors: true })
  demo.onDispose(() => { model.dispose(); material.dispose() })
  still(demo, [reach, depth], (ctx, dx, buried) => {
    fitDiagram(ctx)
    coast(ctx)
    const { trees, dispose } = lean(model, material, dx, buried)
    const matrix = new Matrix4()
    trees.getMatrixAt(0, matrix)
    const project = (p: Vector3): Point => [p.x * 30 + p.z * 11, 62 - p.y * 26 + p.z * 4]
    oval(ctx, [47, 57], 76, 6, '#2a193268')
    paintTree(ctx, { positions, colors }, i => {
      const p = new Vector3().fromArray(positions, i).applyMatrix4(matrix)
      return [...project(p), 27 * p.z - 10 * p.x + 4 * p.y]
    })
    ctx.fillStyle = '#06112955'
    ctx.fillRect(-2400, 63, 4800, 1800)
    stroke(ctx, [[-410, 62], [410, 62]], 2, '#fff6c4')
    const root = project(new Vector3(0, buried / (8 + buried), 0).applyMatrix4(matrix))
    ring(ctx, root, 10, '#ffffff', 2)
    marker(ctx, root, 5, '#ffda8d')
    marker(ctx, project(new Vector3(0, .9, 0).applyMatrix4(matrix)), 5, '#fff')
    demo.stats({ 'Root X': (Math.round(root[0] / 3) / 10).toFixed(1), 'Crown X': dx.toFixed(1) })
    dispose()
  })
}
