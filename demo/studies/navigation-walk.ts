import { detour } from '../../examples/navigation-walk.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { freight } from './hangar.js'
import { plate, trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const gateInput = demo.slider('Opening', -3, 3, 2)
  still(demo, [gateInput], (ctx, gate) => {
    fitDiagram(ctx)
    const path = detour(gate)
    const at = (x: number, z: number): Point => [(x - 3.5) * 67, (z - .5) * 42]
    for (let x = 0; x < 7; x++) for (let z = -3; z <= 3; z++) {
      const [u, v] = at(x + .5, z + .5)
      plate(ctx, u - 31, v - 19, 62, 38, '#356ea748')
      if (x === 3 && z !== gate) freight(ctx, [u, v], 62, 39)
    }
    const start = at(.5, .5)
    glow(ctx, start, 32, gem[4])
    if (path) trace(ctx, [start, ...path.map(([x, , z]) => at(x, z))], gem[1], path.length)
    demo.stats({ Steps: path?.length ?? 0, Gate: gate })
  })
}
