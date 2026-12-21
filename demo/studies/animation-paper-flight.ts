import { pages } from '../../examples/animation-paper-flight.js'
import type { DemoContext } from '../context.js'
import { stroke } from '../core/route-drawing.js'
import type { Point } from '../drawing.js'
import { gem } from './blocks.js'
import { paint, wash, type Pen } from './paint.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

function page(ctx: Pen, sheet: ReturnType<typeof pages>[number], tilt: number) {
  const project = (u: number, v: number): Point => {
    const [x, y, z] = sheet.point(u, v)
    const scale = 445 / (15 - z)
    return [x * scale, (4.5 - y + z * tilt) * scale]
  }
  ctx.globalAlpha = sheet.opacity
  for (let i = 0; i < 10; i++) {
    const a = i * .1 - .5, b = a + .1
    const left = project(-.36, a), right = project(.36, a), top = project(-.36, b)
    const normal = (right[0] - left[0]) * (top[1] - left[1]) - (right[1] - left[1]) * (top[0] - left[0])
    const face = [left, right, project(.36, b), top]
    const ink = normal < 0 ? '#ffe4ae' : '#98c6ff'
    paint(ctx, face, ink)
    stroke(ctx, [left, right], 1, ink)
    if (i > 0 && i < 9) stroke(ctx, [project(-.26, a), project(i === 8 ? .02 : .26, a)], 1, '#32557e')
  }
  ctx.globalAlpha = 1
}

export default function preview(demo: DemoContext) {
  const wind = demo.slider('Spread', 0, 5, 3.7, .1)
  const view = demo.slider('View tilt', -1, 1, .17, .01)
  timeline(demo, 6, 3.46, (ctx, t) => {
    plate(ctx, -265, -165, 530, 330, wash(ctx, -165, 165, '#312a62', '#29537a', '#172b48'), 25)
    for (let i = 0; i < 56; i++) {
      const x = Math.sin(i * 56) * 235, y = 139 - ((i * 193 + t * 46) % 276)
      stroke(ctx, [[x, y], [x + Math.sin(i) * 6, y - 10]], 2, '#c6eaff27')
    }
    for (const sheet of pages(t, wind())) page(ctx, sheet, view())
    paint(ctx, [[-63, 139], [0, 120], [63, 139], [0, 158]], gem[4])
    paint(ctx, [[-61, 139], [0, 156], [61, 139], [53, 168], [-53, 168]], '#d7774c')
    stroke(ctx, [[-42, 139], [42, 139]], 5, '#713546')
  })
}
