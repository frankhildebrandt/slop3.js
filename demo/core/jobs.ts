import { dispatch } from '../../examples/render-jobs.js'
import type { DemoContext } from '../context.js'
import { board } from '../terrain/drawing.js'
import { still } from '../still.js'
import { glow, ring } from './light-drawing.js'

export default function jobs(demo: DemoContext) {
  const eye = demo.slider('Camera X', 0, 12, 4, .5), wait = demo.slider('Interval', 1, 6, 2)
  const tick = demo.slider('Frame', 1, 144, 57)
  still(demo, [eye, wait, tick], (ctx, x, interval, frame) => {
    const visible = dispatch(x, interval, frame)
    const at = board(ctx, 12, 8, (u, v) => {
      const order = visible.indexOf(u + v * 12)
      if (order < 0) return '#193a5e'
      return 'hsl(' + (151 + order * 1.1) + ' 73% ' + (66 - order * .35) + '%)'
    })
    const last = visible.at(-1)!
    ring(ctx, at(last % 12 + .5, Math.floor(last / 12) + .5), 13, '#fff3a5', 3)
    glow(ctx, at(x, 4), 45, '#ff8e49')
    demo.stats({ Ready: visible.length, Waiting: 96 - visible.length })
  })
}
