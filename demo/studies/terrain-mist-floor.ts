import { shelter } from '../../examples/terrain-mist-floor.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { glen, tree } from './glen.js'
import { stroke } from '../core/route-drawing.js'

export default function preview(demo: DemoContext) {
  const roof = demo.slider('Canopy height', 1, 23, 14)
  still(demo, [roof], (ctx, roof) => {
    const [floor, habitat] = shelter(roof)
    fitDiagram(ctx)
    const base = 138 - floor * 11
    const top = 138 - roof * 11
    glen(ctx, base)
    for (let i = -3; i <= 3; i++) tree(ctx, i * 73, base, top)
    const fog = ctx.createLinearGradient(0,base - 82,0,base)
    fog.addColorStop(0, '#5ce6ff00')
    fog.addColorStop(1, '#6fd5f998')
    ctx.fillStyle = fog
    ctx.fillRect(-1600, base - 82, 3200, 82)
    stroke(ctx, [[-266,base], [266,base]], 5, '#95ffbf')
    for (let i = 0; i < 36 * habitat; i++) {
      glow(ctx, [238 * Math.sin(i * 21.6), base - (10 + (roof - 1) * 6) * (.5 + .45 * Math.sin(i * 11))], 10, '#ffdd69')
    }
    demo.stats({ Floor: floor, Habitat: habitat })
  })
}
