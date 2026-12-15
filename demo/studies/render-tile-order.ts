import { approach } from '../../examples/render-tile-order.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { board } from '../terrain/drawing.js'
import { ring } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const east = demo.slider('Look east', -4, 4, 2, 0.25)
  const south = demo.slider('Look south', -4, 4, -2, 0.25)
  still(demo, [east, south], (ctx, east, south) => {
    const order = approach(11, east, south)
    const rank = new Uint8Array(121)
    order.forEach((cell, i) => rank[cell] = i)
    const at = board(ctx, 11, 11, (x, z) => {
      const n = rank[x + z * 11]
      return 'hsl(' + (164 + n * .59) + ' 70% ' + (69 - n * .43) + '%)'
    })
    const first = order.slice(0, 12).map(i => at(i % 11 + .5, Math.floor(i / 11) + .5))
    stroke(ctx, first, 2, '#08315188')
    first.forEach((p, i) => label(ctx, p, String(i + 1), '#072146', 13))
    ring(ctx, at(5.5 + east, 5.5 + south), 14, '#fff092', 2.8)
    demo.stats({ First: order[0], Tiles: order.length })
  })
}
