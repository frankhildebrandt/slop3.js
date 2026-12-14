import { nearest } from '../../examples/lighting-budget.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, ring } from './light-drawing.js'
import { marker, stroke } from './route-drawing.js'

export default function budgetDemo(demo: DemoContext) {
  const budget = demo.slider('Slots', 0, 20, 8), spacing = demo.slider('Block size', 0, 145, 110)
  const camera = demo.slider('Eye X', 20, 530, 209)
  const lamps = Array.from({ length: 45 }, (_, i) => {
    const x = Math.floor(i / 3) % 5 * 110 + 36 + 18 * (i % 3)
    const z = Math.floor(i / 15) * 110 + 55 + 28 * Math.cos(i * 2.5)
    return { cell: [x, 0, z] as const, point: [x - 275, z - 165] as const }
  })
  still(demo, [budget, spacing, camera], (ctx, count, size, eyeX) => {
    fitDiagram(ctx)
    const eye = [eyeX - 275, 0] as const
    if (size) {
      for (let i = 0; i <= 550; i += size) stroke(ctx, [[i - 275, -165], [i - 275, 165]], 2, '#325078')
      for (let k = 0; k <= 330; k += size) stroke(ctx, [[-275, k - 165], [275, k - 165]], 2, '#325078')
    }
    const selected = nearest(lamps, eyeX, 165, count, size)
    for (const lamp of lamps) marker(ctx, lamp.point, 4, '#6286ac')
    for (const lamp of selected) stroke(ctx, [eye, lamp.point], 1.5, '#60dccd88')
    for (const lamp of selected) glow(ctx, lamp.point, 53, '#ff972e')
    glow(ctx, eye, 28, '#18e8ec')
    ring(ctx, eye, 11, '#64fff9')
    demo.stats({ Lit: selected.length, Available: lamps.length, Priority: size ? 'Spread' : 'Nearest' })
  })
}
