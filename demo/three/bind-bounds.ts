import { measure } from '../../examples/three-bind-bounds.js'
import type { DemoContext } from '../context.js'
import { belowStats, still } from '../still.js'
import { drawStrip, strip } from './ribbon.js'

export default function bounds(demo: DemoContext) {
  const level = demo.slider('Band center', -85, 85, 32), bend = demo.slider('Pose', -90, 90, -48)
  const upper = demo.toggle('Hinge joint', true)
  const model = strip(.8), scale = 146
  demo.onDispose(() => model.dispose())
  still(demo, [level, bend, () => Number(upper())], (ctx, center, angle, hinge) => {
    belowStats(ctx)
    const joint = hinge ? 'hinge' : 'base'
    const q = measure(model.mesh, joint, center / 100)
    ctx.translate(-134, 0)
    drawStrip(ctx, model, 0, scale)
    ctx.fillStyle = '#abeef938'
    ctx.fillRect(-90, (-center / 100 - .4) * scale, 180, scale * .8)
    if (q) {
      ctx.lineWidth = 4
      ctx.strokeStyle = '#fffac6'
      ctx.strokeRect(q.min.x * scale, -q.max.y * scale, (q.max.x - q.min.x) * scale, (q.max.y - q.min.y) * scale)
    }
    ctx.translate(269 - Math.sin(-angle * Math.PI / 180) * 65, 0)
    drawStrip(ctx, model, angle * Math.PI / 180, scale)
    demo.stats({ Joint: joint, Min: q?.min.y.toFixed(2) ?? 'Empty', Max: q?.max.y.toFixed(2) ?? 'Empty' })
  })
}
