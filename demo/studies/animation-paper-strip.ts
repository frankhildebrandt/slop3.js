import { streamers } from '../../examples/animation-paper-strip.js'
import type { DemoContext } from '../context.js'
import type { Point } from '../drawing.js'
import { stroke } from '../core/route-drawing.js'
import { label } from './blocks.js'
import { oval, paint, wash, type Pen } from './paint.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

const colors = ['#fa725c', '#ffc350', '#fff4bd', '#48cdbb', '#56b5fd', '#bd8eff', '#ff84b2']

function ribbon(ctx: Pen, x: number, xyz: Float32Array, color: string) {
  function project(i: number): Point {
    const z = xyz[i + 2]
    return [x + xyz[i] + .24 * z, -70 - xyz[i + 1] + .17 * z]
  }
  for (let j = 0; j < xyz.length - 6; j += 6) {
    const a = project(j), b = project(j + 3), c = project(j + 9), d = project(j + 6)
    const area = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])
    ctx.globalAlpha = j % 48 === 6 ? .73 : 1
    const ink = area > 0 ? color : '#fff3d4'
    paint(ctx, [a, b, c, d], ink)
    stroke(ctx, [a, b], 1, ink)
  }
  ctx.globalAlpha = 1
}

export default function preview(demo: DemoContext) {
  const spread = demo.slider('Spread', 0, 4, 2, .05)
  const show = streamers()
  timeline(demo, 2.45, 1.33, (ctx, time) => {
    plate(ctx, -268, -162, 536, 324, wash(ctx, -162, 162, '#44306a', '#202047', '#11132f'), 25)
    ctx.clip()
    plate(ctx, -149, -137, 298, 77, '#0f0b20', 18)
    plate(ctx, -146, -141, 292, 75, wash(ctx, -141, -66, '#fff0bd', '#e29853'), 15)
    plate(ctx, -112, -84, 224, 18, '#291534', 5)
    label(ctx, [0, -110], 'STREAMERS', '#261938', 22)
    for (const x of [-119, 119]) {
      oval(ctx, [x, -110], 12, 12, '#5d354e')
      oval(ctx, [x, -112], 8, 8, time > 1.24 ? '#ff8b76' : '#9df8c4')
    }
    show(time, spread()).forEach(({ x, xyz }, i) => ribbon(ctx, x, xyz, colors[i]))
    demo.stats({ Strips: colors.length, State: time < 1 ? 'Feeding' : time < 1.24 ? 'Held' : 'Released' })
  })
}
