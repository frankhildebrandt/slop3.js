import { Mesh, MeshBasicMaterial } from 'three'
import { ridge } from '../../examples/terrain-mesh.js'
import { drawRegions } from '../../examples/three-regions.js'
import type { DemoContext } from '../context.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import type { Point } from '../drawing.js'
import { still } from '../still.js'
import { peaks, polygon, side } from '../terrain/drawing.js'

export default function regions(demo: DemoContext) {
  const span = demo.slider('Tiles per region', 1, 8, 3), drop = demo.slider('Drop', 0, 14, 5)
  const material = new MeshBasicMaterial()
  demo.onDispose(() => material.dispose())
  still(demo, [span, drop], (ctx, size, pad) => {
    fitDiagram(ctx)
    const model = ridge(side, peaks(), 9, size)
    const { group, dispose } = drawRegions(model, material, pad)
    const at = (x: number, y: number, z: number): Point => [(x - z) * 15.3, (x + z - 16) * 6.8 - y * 3.35]
    const meshes = group.children.filter((m): m is Mesh => m instanceof Mesh)
    for (const [i, { geometry }] of meshes.entries()) {
      const { min, max } = geometry.boundingBox!
      const foot = [[min.x, min.z], [max.x, min.z], [max.x, max.z], [min.x, max.z]]
      const lower = foot.map(([x, z]) => at(x, min.y, z))
      const upper = foot.map(([x, z]) => at(x, max.y, z))
      const ink = 'hsl(' + (173 + i % 4 * 13) + ' 73% 52%)'
      const pos = geometry.getAttribute('position')
      const indices = geometry.getIndex()!.array
      for (let j = 0; j < indices.length; j += 3) {
        const point = (k: number) => at(pos.getX(k), pos.getY(k), pos.getZ(k))
        polygon(ctx, [point(indices[j]), point(indices[j + 1]), point(indices[j + 2])], ink, '#102d5b', .8)
      }
      for (let n = 0; n < 4; n++) stroke(ctx, [lower[n], upper[n]], 1, '#ffc77f')
      stroke(ctx, [...upper, upper[0]], 1.5, '#ffda91')
      stroke(ctx, [...lower, lower[0]], 1.5, '#ffda91')
    }
    demo.stats({ Draws: meshes.length, 'Shared vertices': model.positions.length / 3 })
    dispose()
  })
}
