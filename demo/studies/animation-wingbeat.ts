import { wingSpar } from '../../examples/animation-wingbeat.js'
import type { DemoContext } from '../context.js'
import { marker, stroke } from '../core/route-drawing.js'
import type { Point } from '../drawing.js'
import { gem } from './blocks.js'
import { oval, paint, wash, type Pen } from './paint.js'
import { timeline } from './timeline.js'

type Spar = ReturnType<typeof wingSpar>
const edge = '#0b152d'

/** Project painted cells along the actual ribs so the pattern follows the twist. */
function wing(ctx: Pen, spar: Spar, elevation: number) {
  const scale = 225 - 47 * Math.cos(elevation)
  const rows = spar.map(({ x, y, z, rib }, i) => {
    const s = i / (spar.length - 1)
    const width = Math.sqrt(s * (1 - s))
    return (v: number): Point => {
      const chord = .32 * s + width * (.76 - v * (2.24 - .68 * s))
      const depth = (y + chord * rib[1]) * Math.sin(elevation)
      const height = (z + chord * rib[2]) * Math.cos(elevation)
      return [7 + scale * (x + chord * rib[0]), -scale * (depth + height)]
    }
  })
  const leading = rows.map(at => at(0))
  const trailing = rows.map(at => at(1))
  const rim = [...leading, ...trailing.reverse()]
  paint(ctx, rim, edge)
  stroke(ctx, rim, 6, edge)
  for (let i = 0; i < 24; i += 3) {
    const part = rows.slice(i, i + 4)
    for (const [v, w, color] of [[.02, .44, gem[1]], [.48, .82, gem[2]], [.87, .96, gem[4]]] as const) {
      const front = part.map(at => at(v))
      const back = part.map(at => at(w)).reverse()
      const cell = [...front, ...back, front[0]]
      paint(ctx, cell, color)
      stroke(ctx, cell, 2, edge)
    }
  }
  stroke(ctx, leading, 3, '#d3ffed')
  for (const [size, color] of [[1, edge], [.8, gem[4]], [.54, edge], [.25, '#fff0d6']] as const) {
    const ring = Array.from({ length: 32 }, (_, i) => {
      const t = i * Math.PI / 16, row = 17 + 3.8 * size * Math.cos(t)
      const j = Math.floor(row), r = row - j, v = .36 + .17 * size * Math.sin(t)
      const a = rows[j](v), b = rows[j + 1](v)
      return [a[0] * (1 - r) + b[0] * r, a[1] * (1 - r) + b[1] * r] as const
    })
    paint(ctx, ring, color)
  }
}

function insect(ctx: Pen, spar: Spar, elevation: number) {
  const h = Math.sin(elevation)
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    wing(ctx, spar, elevation)
    const tip: Point = [36, -105 * h]
    stroke(ctx, [[4, -41 * h], [12, -84 * h], tip], 3, gem[4])
    marker(ctx, tip, 4, '#fff0d6')
    ctx.restore()
  }
  oval(ctx, [0, 27 * h], 10, 52 * h, edge)
  for (let i = 1; i < 6; i++) oval(ctx, [0, 12 * i * h], 9 - i, 4 * h, gem[4])
  oval(ctx, [0, -9 * h], 15, 33 * h, edge)
  oval(ctx, [0, -9 * h], 10, 28 * h, wash(ctx, -35 * h, 22 * h, '#ffefc3', '#f69551', '#602965'))
  marker(ctx, [0, -46 * h], 12, edge)
  for (const x of [-7, 7]) marker(ctx, [x, -50 * h], 4, gem[1])
}

export default function preview(demo: DemoContext) {
  const strength = demo.slider('Strength', 0, 1, .84, .01)
  const angle = demo.slider('Elevation (°)', 20, 90, 62)
  timeline(demo, 2, .17, (ctx, time) => {
    const spar = wingSpar(time * 1.5, strength())
    ctx.translate(0, 21)
    insect(ctx, spar, angle() * Math.PI / 180)
    const degrees = (radians: number) => Math.round(radians * 180 / Math.PI) + '°'
    const tip = spar.at(-1)!
    demo.stats({ Root: degrees(spar[0].stroke), Tip: degrees(tip.stroke), Twist: degrees(tip.twist) })
  })
}
