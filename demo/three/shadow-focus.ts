import { Vector3 } from 'three'
import { trackSun } from '../../examples/three-shadow-focus.js'
import type { DemoContext } from '../context.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import type { Point } from '../drawing.js'
import { still } from '../still.js'

export default function shadowDemo(demo: DemoContext) {
  const texel = demo.slider('Texel size', 4, 60, 32), angle = demo.slider('Azimuth °', 0, 180, 38)
  still(demo, [texel, angle], (ctx, size, degrees) => {
    fitDiagram(ctx)
    const update = trackSun(degrees * Math.PI / 180, size)
    const path: Point[] = [], samples: Point[] = []
    for (let i = 0; i <= 180; i++) {
      const x = i * 3 - 270, z = 107 * Math.sin(x / 68)
      path.push([x, z])
      const { redraw, target } = update(new Vector3(x, 0, z), i / 60)
      if (redraw) samples.push([target.x, target.z])
    }
    stroke(ctx, path, 18, '#0e233b')
    stroke(ctx, path, 4, '#52f1e1')
    stroke(ctx, samples, 2, '#ffba58')
    for (const at of samples) {
      marker(ctx, at, 7, '#ffb44f')
      marker(ctx, at, 3, '#fff6d1')
    }
    const last = samples.at(-1)!
    glow(ctx, last, 32, '#ff923b')
    ring(ctx, last, 12, '#fff2aa')
    demo.stats({ Frames: path.length, Redraws: samples.length, Reused: path.length - samples.length })
  })
}
