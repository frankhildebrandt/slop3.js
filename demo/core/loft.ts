import { loft, type Ring } from 'slop3.js/geometry/loft'
import type { DemoContext } from '../context.js'
import { drawing, path } from '../drawing.js'
import { drawSections } from './section-mesh.js'

/** Turn a vase profile into elliptical rings, folding the last band inward to form the lip. */
function vase(body: number, neck: number): Ring[] {
  return [
    [-130, 53, 2], [-120, 53, 0], [-97, .79 * body, 0], [-56, body, 1],
    [-42, body, 2], [-35, body, 1], [-21, body, 0], [13, body * .92, 0],
    [62, neck + 8, 0], [81, neck, 1], [109, neck, 0], [120, neck + 10, 2],
    [130, neck + 10, 2], [130, neck + 3, 0],
  ].map(([y, r, swatch]) => ({ y, radius: [r, r * .88], swatch }))
}

function profile(ctx: CanvasRenderingContext2D, rings: Ring[]) {
  ctx.fillStyle = '#2863ed12'
  const left = rings.map(({ y, radius }) => [-radius[0], -y] as const)
  const right = rings.map(({ y, radius }) => [radius[0], -y] as const)
  path(ctx, [...left, ...right.slice().reverse()])
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#2463eb'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.lineWidth = 1
  for (const [i, point] of left.entries()) {
    ctx.strokeStyle = '#2463eb75'
    path(ctx, [point, right[i]])
    ctx.stroke()
    for (const [x, y] of [point, right[i]]) {
      ctx.beginPath()
      ctx.arc(x, y, 3, 0, 2 * Math.PI)
      ctx.fillStyle = rings[i].swatch === 2 ? '#ef761a' : '#164dbb'
      ctx.fill()
    }
  }
}

export default function loftDemo({ canvas, slider, toggle, stats, frame }: DemoContext) {
  const body = slider('Body radius', 58, 120, 101)
  const neck = slider('Neck radius', 15, 66, 36)
  const sides = slider('Sides', 4, 32, 16)
  const wire = toggle('Wireframe', false)
  let previous = ''
  frame(() => {
    const state = [body(), neck(), sides(), wire(), canvas.width, canvas.height].join()
    if (state === previous) return
    previous = state
    const rings = vase(body(), neck())
    const mesh = loft(rings, sides(), 0, true)
    const stacked = canvas.width < canvas.height * 1.2
    const ctx = stacked ? drawing(canvas, 360, 780) : drawing(canvas, 660, 435)
    ctx.font = '600 16px system-ui'
    ctx.textAlign = 'center'
    ctx.translate(stacked ? 0 : -163, stacked ? -160 : 6)
    profile(ctx, rings)
    ctx.fillStyle = '#344d74'
    ctx.fillText('Ring profile', 0, 171)
    ctx.translate(stacked ? 0 : 326, stacked ? 340 : 0)
    drawSections(ctx, mesh, [215, 187, 29], wire())
    ctx.fillStyle = '#344d74'
    ctx.fillText('Lofted surface', 0, 171)
    stats({ Rings: rings.length, Vertices: mesh.points.length / 3, Triangles: mesh.triangles.length / 4 })
  })
}
