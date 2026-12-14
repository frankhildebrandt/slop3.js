import { walls } from '../../examples/terrain-skirts.js'
import { stroke } from '../core/route-drawing.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { polygon, ruler } from './drawing.js'

export default function skirts(demo: DemoContext) {
  const lift = demo.slider('Ledge', -4, 4, 1), gap = demo.slider('Open cell', 0, 11, 5)
  still(demo, [lift, gap], (ctx, h, missing) => {
    const at = ruler(ctx)
    const line = [5, 8, 11, 6, 10, 8, 5].map((y, i) => ({ x: i * 2, y: y + h, z: 0 }))
    const levels = [2, 3, 3, 4, 7, 5, 4, 3, 4, 4, 3, 2].map((y, i) => i === missing ? undefined : y)
    const faces = walls(line, 2, levels)
    for (const face of faces) polygon(ctx, face.map(p => at(p.x, p.y)), '#ffa159dc', '#ffd88d', 1.4)
    levels.forEach((y, i) => {
      if (y === undefined) return
      polygon(ctx, [at(i, 0), at(i, y), at(i + 1, y), at(i + 1, 0)], '#137481')
      stroke(ctx, [at(i, y), at(i + 1, y)], 3, '#7dffdb')
    })
    stroke(ctx, line.map(p => at(p.x, p.y)), 4, '#fff8be')
    demo.stats({ Walls: faces.length, 'Open cell': missing })
  })
}
