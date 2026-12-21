import { beltSpan } from 'slop3.js/geometry/belt-span'
import { windingBench } from '../../examples/animation-tape-reels.js'
import type { DemoContext } from '../context.js'
import { ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { wash, type Pen } from './paint.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

function reel(c: Pen, x: number, r: number, angle: number, color: string) {
  c.save()
  c.translate(x, 0)
  marker(c, [0, 6], 108, '#0b152d')
  marker(c, [0, 0], 106, '#344c73')
  ring(c, [0, 0], 103, '#83aeed', 3)
  marker(c, [0, 0], r, '#121e37')
  for (let radius = 30; radius < r; radius += 4) ring(c, [0, 0], radius, '#233353', 1)
  ring(c, [0, 0], r, color, 3)
  c.rotate(angle)
  for (let i = 0; i < 3; i++) {
    stroke(c, [[0, 0], [100, 0]], 13, '#adc6e1')
    marker(c, [91, 0], 4, i ? '#314668' : '#fffad3')
    c.rotate(2 * Math.PI / 3)
  }
  marker(c, [0, 0], 28, color)
  marker(c, [0, 0], 20, '#0a1834')
  marker(c, [10, 0], 5, color)
  c.restore()
}

/** Draw the upper external tangent. Surface marks follow the length wound so far. */
export default function preview(demo: DemoContext) {
  const layers = demo.slider('Turns', 2, 22, 8)
  timeline(demo, 12, 1.7, (c, seconds) => {
    const { supplyRadius: a, takeUpRadius: b, supplyAngle, takeUpAngle, travel } = windingBench(seconds, layers())
    plate(c, -271, -133, 542, 266, wash(c, -133, 133, '#4d678a', '#274677', '#1d3056'), 32)
    const span = beltSpan([-141, 0, a], [141, 0, b], -1)
    c.save()
    c.translate(...span.from)
    c.rotate(span.angle)
    stroke(c, [[0, 0], [span.length, 0]], 6, '#101f3a')
    for (let x = travel % 28; x < span.length; x += 28) marker(c, [x, 0], 2, gem[4])
    c.restore()
    reel(c, -141, a, supplyAngle, gem[1])
    reel(c, 141, b, takeUpAngle, gem[4])
    label(c, [-141, 156], 'SUPPLY', gem[1])
    label(c, [141, 156], 'TAKE-UP', gem[4])
    demo.stats({ Supply: a.toFixed(1), 'Take-up': b.toFixed(1), Travel: travel.toFixed(1) })
  })
}
