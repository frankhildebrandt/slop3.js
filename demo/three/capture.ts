import { PerspectiveCamera } from 'three'
import { mirror } from '../../examples/three-capture.js'
import type { DemoContext } from '../context.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import type { Point } from '../drawing.js'
import { still } from '../still.js'

export default function captureDemo(demo: DemoContext) {
  const cost = demo.slider('Cost ms', 1, 45, 10), frame = demo.slider('Frame', 0, 120, 84)
  const width = demo.slider('Width cap', 320, 1280, 768, 16)
  still(demo, [cost, frame, width], (ctx, ms, cursor, limit) => {
    fitDiagram(ctx)
    const eye = new PerspectiveCamera(), update = mirror(1920, 1080, limit)
    const path: Point[] = [], captures: Point[] = []
    let size = ''
    for (let i = 0; i <= 120; i++) {
      eye.position.x = 5 * Math.sin(i / 14)
      const point: Point = [(i - 60) * 4.5, eye.position.x * 19 - 26]
      path.push(point)
      if (i > cursor) continue
      const busy = i % 15 < 4
      const due = update(eye, i / 60, busy, (w, h) => {
        size = w + ' × ' + h
        return ms
      })
      if (due) captures.push(point)
      const bar = due ? 26 + 36 * limit / 1280 : 11
      stroke(ctx, [[point[0], 164], [point[0], 164 - bar]], 3, due ? '#ffb25a' : busy ? '#ec6a73' : '#43779a')
    }
    stroke(ctx, path, 4, '#375578')
    stroke(ctx, path.slice(0, cursor + 1), 4, '#3befdc')
    for (const at of captures) marker(ctx, at, 7, '#ffb44f')
    glow(ctx, path[cursor], 35, '#32eefd')
    ring(ctx, path[cursor], 14, '#dcffff')
    demo.stats({ Target: size, Captures: captures.length, Reused: cursor + 1 - captures.length })
  })
}
