import type { DemoContext } from '../context.js'
import { belowStats, still } from '../still.js'
import { drawStrip, strip } from './ribbon.js'

export default function skin(demo: DemoContext) {
  const bend = demo.slider('Hinge', -90, 90, 53)
  const blend = demo.slider('Blend width', 4, 200, 95)
  still(demo, [bend, blend], (ctx, angle, width) => {
    belowStats(ctx)
    const model = strip(width / 100)
    const { skinWeight, position } = model.mesh.geometry.attributes
    let mixed = 0
    for (let i = 0; i < position.count; i++) {
      const weight = skinWeight.getY(i)
      if (weight > 0 && weight < 1) mixed++
    }
    ctx.translate(Math.sin(angle * Math.PI / 180) * 80, -12)
    drawStrip(ctx, model, angle * Math.PI / 180, 166)
    demo.stats({ Vertices: position.count, Blended: mixed, Angle: angle + '°' })
    model.dispose()
  })
}
