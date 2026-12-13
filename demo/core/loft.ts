import { loft, loftContours, type Ring } from 'slop3.js/geometry/loft'
import type { DemoContext } from '../context.js'
import { drawing, path } from '../drawing.js'
import { drawSections } from './section-mesh.js'

/** Only an open vase needs an inward-facing lip. */
function vase(body: number, neck: number, open: boolean): Ring[] {
  const profile = [
    [-130, 53, 2], [-120, 53, 0], [-97, .79 * body, 0], [-56, body, 1],
    [-42, body, 2], [-35, body, 1], [-21, body, 0], [13, body * .92, 0],
    [62, neck + 8, 0], [81, neck, 1], [109, neck, 0], [120, neck + 10, 2],
    [130, neck + 10, 2],
  ]
  if (open) profile.push([130, neck + 3, 0])
  return profile.map(([y, r, swatch]) => ({ y, radius: [r, r * .88], swatch }))
}

/** Loft convex superellipses along Z, then rotate the solid to match the upright ring profile. */
function solid(rings: Ring[], sides: number) {
  const sections = rings.map(({ y, radius }) => Array.from({ length: sides }, (_, i) => {
    const angle = 2 * Math.PI * i / sides
    const u = Math.cos(angle), v = Math.sin(angle)
    const scale = (u ** 4 + v ** 4) ** -.25
    return [radius[0] * u * scale, radius[1] * v * scale, y] as const
  }))
  const { points, triangles } = loftContours(sections)
  const upright = []
  for (let i = 0; i < points.length; i += 3) upright.push(points[i], points[i + 2], -points[i + 1])
  return { points: upright, triangles }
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
  const contours = toggle('Contours', false)
  const wire = toggle('Wireframe', false)
  let previous = ''
  frame(() => {
    const state = [body(), neck(), sides(), contours(), wire(), canvas.width, canvas.height].join()
    if (state === previous) return
    previous = state
    const rings = vase(body(), neck(), !contours())
    const mesh = contours() ? solid(rings, sides()) : loft(rings, sides(), 0, true)
    const stacked = canvas.width < canvas.height * 1.2
    const ctx = stacked ? drawing(canvas, 360, 780) : drawing(canvas, 660, 435)
    ctx.font = stacked ? '600 20px system-ui' : '600 16px system-ui'
    ctx.textAlign = 'center'
    ctx.translate(stacked ? 0 : -163, stacked ? -160 : 6)
    profile(ctx, rings)
    ctx.fillStyle = '#344d74'
    ctx.fillText('Side profile', 0, 171)
    ctx.translate(stacked ? 0 : 326, stacked ? 340 : 0)
    drawSections(ctx, mesh, [215, 187, 29], wire())
    ctx.fillStyle = '#344d74'
    ctx.fillText(contours() ? 'Closed contours' : 'Open rings', 0, 171)
    stats({ Sections: rings.length, Vertices: mesh.points.length / 3, Triangles: mesh.triangles.length / 4 })
  })
}
