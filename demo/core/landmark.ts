import { summit } from '../../examples/camera-landmark.js'
import type { DemoContext } from '../context.js'
import { amber, board, cream, ice, ink, link, rivet } from './instruments.js'

export default function landmark({ canvas, slider, frame, stats }: DemoContext) {
  const bias = slider('Search center', -36, 36, 15)
  const height = slider('West summit', 7, 25, 19)
  frame(() => {
    const ctx = board(canvas)
    const terrain = (x: number, z: number) => {
      const a = height() - Math.hypot(x + 19, z + 4) * .86
      const b = 17 - Math.hypot(x - 18, z - 6) * .68
      return Math.max(0, a, b, 12 - Math.hypot(x, z + 9)) + Math.cos(.5 * x + .3 * z)
    }
    const [cx, cy, cz] = summit(terrain, bias())!
    const project = (x: number, y: number, z: number) => [x * 5.8 - z * 2, 72 - 8 * y + z * 5] as const
    for (let z = -16; z <= 16; z++) {
      ctx.beginPath()
      for (let x = -40; x <= 40; x++) ctx.lineTo(...project(x, terrain(x, z), z))
      ctx.lineWidth = z === cz ? 3 : 1.4
      ctx.strokeStyle = z === cz ? amber : ice
      ctx.stroke()
      ctx.lineTo(280, 350)
      ctx.lineTo(-280, 350)
      ctx.fillStyle = ink
      ctx.fill()
    }
    const [x, y] = project(cx, cy, cz)
    link(ctx, x, y, x, y - 49, cream, 3)
    link(ctx, x, y - 43, x + 19, y - 43, amber, 11)
    rivet(ctx, x, y, 9)
    stats({ Summit: cx + ', ' + cz, Elevation: cy.toFixed(1) + ' m' })
  }, 'on-demand')
}
