import { piston } from '../../examples/animation-slider-crank.js'
import type { DemoContext } from '../context.js'
import { amber, board, cream, disc, ice, ink, link, rivet } from './instruments.js'

export default function sliderCrank({ canvas, slider, frame, stats }: DemoContext) {
  const radius = slider('Crank radius', 18, 78, 63)
  const length = slider('Rod length', 106, 168, 156)
  let turns = .075
  frame(dt => {
    turns = (turns + dt * .46) % 1
    const ctx = board(canvas)
    const motor = piston(radius(), length())
    const { reach, lift, height, tilt } = motor(turns)
    ctx.translate(0, 78)
    for (const x of [-56, 56]) {
      link(ctx, x, -252, x, -48, ink, 21)
      link(ctx, x, -252, x, -48, ice, 10)
    }
    disc(ctx, 0, 0, 108, ink)
    disc(ctx, 0, 0, 103, amber)
    disc(ctx, 0, 0, 89, ink)
    for (let i = 0; i < 6; i++) {
      const t = Math.PI * 2 * (turns + i / 6)
      link(ctx, 0, 0, 91 * Math.cos(t), -91 * Math.sin(t), amber, 17)
    }
    rivet(ctx, 0, 0, 24)
    link(ctx, -28, -height, 28, -height, cream, 37)
    link(ctx, reach, -lift, 0, -height, ink, 24)
    link(ctx, reach, -lift, 0, -height, ice, 17)
    rivet(ctx, reach, -lift, 13)
    rivet(ctx, 0, -height, 10, cream)
    stats({ 'Rod tilt': Math.round(tilt * 180 / Math.PI) + '°', Height: height.toFixed(1) + ' mm' })
  })
}
