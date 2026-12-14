import { dirtyTiles } from '../../examples/lighting-columns.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, tile } from './light-drawing.js'
import { stroke } from './route-drawing.js'

export default function columnDemo(demo: DemoContext) {
  const lamp = demo.slider('Lamp X', -12, 84, 29), reach = demo.slider('Range', 1, 45, 17)
  still(demo, [lamp, reach], (ctx, x, radius) => {
    fitDiagram(ctx)
    const point = (x: number, z: number) => [(x - 36) * 7, (z - 24) * 7] as const
    const cells = dirtyTiles(x, 22, radius)
    for (let z = 0; z < 12; z++) for (let i = 0; i < 18; i++) tile(ctx, point(i * 4 + 2, z * 4 + 2), 25, '#244069')
    for (const [i, k] of cells) tile(ctx, point(i * 4 + 2, k * 4 + 2), 25, '#178587')
    const a = x + .5, b = 22.5
    const north = point(a, b - radius)
    stroke(ctx, [north, point(a + radius, b), point(a, b + radius), point(a - radius, b), north], 3, '#9dfff1')
    glow(ctx, point(a, b), 58, '#ffad35')
    demo.stats({ Updated: cells.length, Skipped: 216 - cells.length, 'Chunk size': '4 × 4' })
  })
}
