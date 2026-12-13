import { sweep, type Station } from 'slop3.js/geometry/sweep'
import type { DemoContext } from '../context.js'
import { drawing } from '../drawing.js'
import { drawSections } from './section-mesh.js'

/** Point the broad face away from the coil axis and mark both ends with contrasting collars. */
function coil(turns: number, width: number): Station[] {
  const count = Math.round(turns * 24)
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count
    const angle = 2 * Math.PI * turns * t
    const y = Math.sin(angle), z = Math.cos(angle)
    const end = Math.min(i, count - i)
    return {
      center: [(t - .5) * 444, y * 95, z * 95],
      facing: [0, y, z],
      width, thickness: width * .8,
      swatch: end <= 2 ? 2 : end === 3 ? 1 : 0,
    }
  })
}

export default function sweepDemo({ canvas, slider, toggle, stats, frame }: DemoContext) {
  const turns = slider('Turns', 1, 4.5, 3.5, .25)
  const width = slider('Tube radius', 7, 32, 23)
  const sides = slider('Sides', 4, 24, 12)
  const wire = toggle('Wireframe', false)
  let previous = ''
  frame(() => {
    const state = [turns(), width(), sides(), wire(), canvas.width, canvas.height].join()
    if (state === previous) return
    previous = state
    const stations = coil(turns(), width())
    const mesh = sweep(stations, sides())
    const ctx = drawing(canvas, 635, 435)
    ctx.translate(0, 15)
    drawSections(ctx, mesh, [198, 222, 28], wire())
    stats({ Stations: stations.length, Vertices: mesh.points.length / 3, Triangles: mesh.triangles.length / 4 })
  })
}
