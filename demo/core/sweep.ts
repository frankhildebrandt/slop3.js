import { sweep, type Station } from 'slop3.js/geometry/sweep'
import { trefoil } from '../../examples/geometry-sweep.js'
import type { DemoContext } from '../context.js'
import { drawing } from '../drawing.js'
import { rangeField } from '../range-field.js'
import { studio } from '../studio.js'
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

export default function sweepDemo({ canvas, controls, slider, toggle, stats, frame }: DemoContext) {
  const turns = rangeField('Helix turns', 1, 4.5, 3.5, .25)
  controls.append(turns.field)
  const width = slider('Tube radius', 7, 32, 23)
  const sides = slider('Sides', 4, 24, 12)
  const loop = toggle('Closed knot', false)
  const wire = toggle('Wireframe', false)
  let previous = ''
  frame(() => {
    const state = [turns.input.value, width(), sides(), loop(), wire(), canvas.width, canvas.height].join()
    if (state === previous) return
    previous = state
    turns.input.disabled = loop()
    const mesh = loop() ? trefoil(sides(), width() / 100, 32) : sweep(coil(turns.input.valueAsNumber, width()), sides())
    const ctx = drawing(canvas, 635, 435)
    studio(ctx)
    ctx.translate(0, 10)
    const shape = loop() ? { ...mesh, points: mesh.points.map(p => p * 113) } : mesh
    drawSections(ctx, shape, [loop() ? 224 : 198, 222, 28], wire(), loop() ? .06 : .5)
    const vertices = mesh.points.length / 3
    stats({ Stations: vertices / sides(), Vertices: vertices, Triangles: mesh.triangles.length / 4 })
  }, 'on-demand')
}
