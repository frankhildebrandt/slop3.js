import { sheet } from '../../examples/geometry-page-curl.js'
import type { DemoContext } from '../context.js'
import { stroke } from '../core/route-drawing.js'
import type { Point } from '../drawing.js'
import { paint } from './paint.js'
import { timeline } from './timeline.js'

const columns = 64, rows = 24
const offset = (x: number, y: number) => (y * (columns + 1) + x) * 3

/** Draw the flat edge first so the turned side covers the writing beneath it. */
export default function preview(demo: DemoContext) {
  const radius = demo.slider('Curl radius', .12, .55, .28, .01)
  const pose = sheet(columns, rows)
  timeline(demo, 5, 2.1, (ctx, time) => {
    const crease = 2.96 + 1.24 * Math.cos(time * 2 * Math.PI / 5)
    const p = pose(crease, radius())
    const project = (x: number, y: number, z = 0): Point =>
      [104 * (x - 2) + 32 * y, 42 + (x - 2) * 12 - 91 * y - 93 * z]
    const point = (x: number, y: number): Point => {
      const i = offset(x, y)
      return project(p[i], p[i + 1], p[i + 2])
    }
    for (let layer = 4; layer >= 0; layer--) {
      const face = [[0, -1], [4, -1], [4, 1], [0, 1]].map(([x, y]) => project(x, y, -.05 * layer - .05))
      paint(ctx, face, layer ? '#537694' : '#20395c')
      stroke(ctx, [...face, face[0]], 2, '#0f2341')
    }
    for (let x = 0; x < columns; x++) {
      for (let y = 0; y < rows; y++) {
        const a = offset(x, y), b = a + 3
        const rise = (p[b + 2] - p[a + 2]) * columns / 4
        const turned = p[b] < p[a]
        const shade = Math.round(rise * 28)
        const color = turned ? 'hsl(35 85% ' + (70 + shade * .85) + '%)' : 'hsl(176 69% ' + (81 - shade) + '%)'
        const face = [point(x, y), point(x + 1, y), point(x + 1, y + 1), point(x, y + 1)]
        paint(ctx, face, color)
        stroke(ctx, [...face, face[0]], 1.1, color)
        if (!turned && x > 4 && x < 58 && y % 3 === 0 && y > 0) {
          stroke(ctx, [face[0], face[1]], 1.4, '#248b90')
        }
        if (turned && (x + y) % 8 === 0) stroke(ctx, [face[2], face[2]], 2.7, '#c17f4b')
      }
    }
    demo.stats({ Crease: crease.toFixed(2), Radius: radius().toFixed(2) })
  })
}
