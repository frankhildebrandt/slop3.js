import { roundedBox } from 'slop3.js/geometry/rounded-box'
import type { DemoContext } from '../context.js'
import { drawing } from '../drawing.js'
import { studio } from '../studio.js'
import { drawSections } from './section-mesh.js'

/** Color the six UV islands separately so the bevels remain easy to inspect. */
function build(radius: number, segments: number) {
  const { positions, indices } = roundedBox([224, 224, 224], radius, segments)
  const triangles: number[] = []
  for (let i = 0; i < indices.length; i += 3) {
    triangles.push(indices[i], indices[i + 1], indices[i + 2], Math.floor(6 * i / indices.length))
  }
  return { points: Array.from(positions), triangles }
}

export default function rounded({ canvas, frame, slider, toggle, stats }: DemoContext) {
  const radius = slider('Radius', 0, 112, 36)
  const segments = slider('Bevel segments', 1, 12, 4)
  const yaw = slider('Rotation', -180, 180, 35)
  const wire = toggle('Wireframe', true)
  let previous = ''
  frame(() => {
    const key = [radius(), segments(), yaw(), wire(), canvas.width, canvas.height].join()
    if (key === previous) return
    previous = key
    const mesh = build(radius(), segments())
    const ctx = drawing(canvas, 500, 400)
    studio(ctx)
    drawSections(ctx, mesh, [224, 224, 194, 194, 214, 214], wire(), yaw() * Math.PI / 180)
    stats({ Radius: radius(), Vertices: mesh.points.length / 3, Triangles: mesh.triangles.length / 4 })
  }, 'on-demand')
}
