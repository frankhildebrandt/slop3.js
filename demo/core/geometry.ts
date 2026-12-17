import { indexedNormals, positionBounds } from 'slop3.js/geometry'
import type { DemoContext } from '../context.js'
import { drawing, path, type Point } from '../drawing.js'
import { checkerboard, projectTexture } from './box-uvs.js'

function ripple(height: number) {
  const positions: number[] = [], indices: number[] = []
  for (let z = 0; z <= 16; z++) {
    for (let x = 0; x <= 22; x++) {
      const i = positions.length / 3
      const y = height * Math.sin(x * .36) * Math.cos(z * .39)
      positions.push((x - 11) * 22, y, (z - 8) * 22)
      if (x < 22 && z < 16) indices.push(i, i + 23, i + 1, i + 1, i + 23, i + 24)
    }
  }
  const vertices = new Float32Array(positions)
  const triangles = new Uint16Array(indices)
  return { vertices, triangles, normals: indexedNormals(vertices, triangles), bounds: positionBounds(vertices) }
}

function project(x: number, y: number, z: number): Point {
  return [.866 * x - .5 * z, .42 * (.5 * x + .866 * z) - .908 * y]
}

function bounds(ctx: CanvasRenderingContext2D, [[x0, y0, z0], [x1, y1, z1]]: ReturnType<typeof positionBounds>) {
  ctx.strokeStyle = '#4d648b'
  ctx.setLineDash([6, 5])
  ctx.lineWidth = 1.5
  for (const y of [y0, y1]) {
    path(ctx, [project(x0, y, z0), project(x0, y, z1), project(x1, y, z1), project(x1, y, z0)])
    ctx.closePath()
    ctx.stroke()
  }
  for (const x of [x0, x1]) for (const z of [z0, z1]) {
    path(ctx, [project(x, y0, z), project(x, y1, z)])
    ctx.stroke()
  }
  ctx.setLineDash([])
}

function arrow(ctx: CanvasRenderingContext2D, [x, y]: Point, [dx, dy]: Point) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(Math.atan2(dy, dx))
  const length = 27 * Math.hypot(dx, dy)
  path(ctx, [[0, 0], [length, 0]])
  ctx.strokeStyle = '#ef6c18'
  ctx.lineWidth = 2.2
  ctx.stroke()
  path(ctx, [[length + 2, 0], [length - 5, -3.5], [length - 5, 3.5]])
  ctx.fillStyle = '#ef6c18'
  ctx.fill()
  ctx.restore()
}

export default function geometry({ canvas, slider, toggle, frame, stats }: DemoContext) {
  const height = slider('Wave height', 0, 80, 54)
  const textured = toggle('Box UVs', false)
  const showNormals = toggle('Vertex normals', true)
  const showBounds = toggle('Bounds', true)
  const pattern = checkerboard(canvas.getContext('2d')!)
  let previous = ''

  frame(() => {
    const state = [height(), textured(), showNormals(), showBounds(), canvas.width, canvas.height].join()
    if (state === previous) return
    previous = state
    const ctx = drawing(canvas, 680, 425)
    const mesh = ripple(height())
    const { vertices, triangles, normals } = mesh
    const texture = textured() ? projectTexture(pattern, vertices, triangles) : undefined
    const points: Point[] = []
    for (let i = 0; i < vertices.length; i += 3) points.push(project(vertices[i], vertices[i + 1], vertices[i + 2]))

    ctx.strokeStyle = '#ffffff80'
    ctx.lineWidth = .85
    for (let i = 0; i < triangles.length; i += 3) {
      const a = triangles[i], b = triangles[i + 1], c = triangles[i + 2]
      const light = -.55 * normals[a * 3] + .75 * normals[a * 3 + 1] + .35 * normals[a * 3 + 2]
      ctx.fillStyle = `hsl(${216 - vertices[a * 3 + 1] * .4} 85% ${36 + light * 26}%)`
      path(ctx, [points[a], points[b], points[c]])
      ctx.closePath()
      ctx.fill()
      if (texture) {
        ctx.fillStyle = texture(i, points[a], points[b], points[c])
        ctx.fill()
      } else ctx.stroke()
    }
    if (showBounds()) bounds(ctx, mesh.bounds)
    if (showNormals()) {
      for (let z = 0; z <= 16; z += 4) for (let x = 1; x <= 22; x += 4) {
        const i = z * 23 + x
        arrow(ctx, points[i], project(normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]))
      }
    }
    const [min, max] = mesh.bounds
    stats({ Vertices: points.length, Triangles: triangles.length / 3, 'Y span': (max[1] - min[1]).toFixed(1) })
  }, 'on-demand')
}
