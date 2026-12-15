import { overhang } from '../../examples/lighting-sky-cache.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { board } from '../terrain/drawing.js'
import { ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'

export default function preview(demo: DemoContext) {
  const edge = demo.slider('Roof edge', 1, 15, 9)
  const level = demo.slider('Sun height', 0, 7, 3)
  still(demo, [edge, level], (ctx, edge, level) => {
    const sky = overhang(edge)
    const at = board(ctx, 16, 8, (x,z) => {
      const light = sky.exposure(x, 7 - z, 0)
      return light === 1 ? gem[4] : light ? gem[1] : gem[0]
    })
    stroke(ctx, [at(0,4), at(edge,4)], 6, '#fcf8f6')
    marker(ctx, at(edge - .5, 7.5 - level), 9, '#001932')
    ring(ctx, at(edge - .5, 7.5 - level), 9, '#ffffff', 2)
    demo.stats({ Direct: sky.exposure(edge, level, 0), Edge: sky.exposure(edge - 1, level, 0), Shade: sky.exposure(0, level, 0) })
  })
}
