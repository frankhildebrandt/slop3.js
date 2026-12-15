import { seaFloor } from '../../examples/three-ocean-plane.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { polygon } from '../terrain/drawing.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const cells = demo.slider('Subdivisions', 1, 21, 11)
  const depth = demo.slider('Depth', 1, 7, 4)
  still(demo, [cells, depth], (ctx, cells, depth) => {
    fitDiagram(ctx)
    const water = seaFloor(cells, depth)
    const { position, waterDepth } = water.attributes
    function at(i: number, offset = 0): Point {
      return [225 * (position.getX(i) - position.getZ(i)), 92 * (position.getX(i) + position.getZ(i)) - 45 - offset * 15]
    }
    const end = position.count - 1
    const corners = [0, cells, end, end - cells]
    polygon(ctx, corners.map(i => at(i, waterDepth.getX(i))), '#faac777f', gem[4], 2)
    for (const c of corners) stroke(ctx, [at(c), at(c, -depth)], 2, gem[6])
    const index = water.index!
    for (let i = 0; i < index.count; i += 3) {
      const triangle = [0, 1, 2].map(j => at(index.getX(i + j)))
      polygon(ctx, triangle, '#1376a896', '#92f5ff9e', 1)
    }
    demo.stats({ Triangles: index.count / 3, Depth: -waterDepth.getX(0) })
    water.dispose()
  })
}
