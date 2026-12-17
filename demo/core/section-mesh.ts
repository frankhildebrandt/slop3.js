import type { MeshTemplate } from 'slop3.js/geometry/loft'
import { path, type Point } from '../drawing.js'
import { contact } from '../studio.js'

type Vertex = [x: number, y: number, depth: number]

/** Orthographic view with the camera above the object and to its right. */
function project(points: readonly number[], yaw: number) {
  const vertices: Vertex[] = []
  const c = Math.cos(yaw), s = Math.sin(yaw), up = Math.cos(.3), tilt = Math.sin(.3)
  for (let i = 0; i < points.length; i += 3) {
    const x = points[i], y = points[i + 1], z = points[i + 2]
    const depth = x * s + z * c
    vertices.push([x * c - z * s, y * up - depth * tilt, y * tilt + depth * up])
  }
  return vertices
}

/** Shade the outside by face normal and leave the inside of open meshes dark. */
function shade(a: Vertex, b: Vertex, c: Vertex, hue: number) {
  const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2]
  const u = c[0] - a[0], v = c[1] - a[1], w = c[2] - a[2]
  const nx = y * w - z * v, ny = z * u - x * w, nz = x * v - y * u
  if (nz <= 0) return '#102447'
  const length = Math.hypot(nx, ny, nz)
  const light = (-.58 * nx + .63 * ny + .51 * nz) / length
  const rim = (1 - nz / length) ** 3
  const primary = Math.max(0, (-.41 * nx + .37 * ny + .834 * nz) / length) ** 17
  const strip = Math.exp(-(((nx / length + .48) * 9) ** 2))
  const bounce = Math.exp(-(((nx / length - .83) * 7) ** 2))
  const value = 35 + 22 * light + 28 * rim + 32 * primary + 15 * strip + 18 * bounce
  const tint = hue + (hue < 80 ? 0 : (1 - light) * 10)
  return `hsl(${tint} 76% ${Math.min(96, value)}%)`
}

/** Paint the actual indexed faces from back to front, looking up one hue per swatch. */
export function drawSections(ctx: CanvasRenderingContext2D, { points, triangles }: MeshTemplate, hues: number[], wire: boolean, yaw = .5, closed = false) {
  const vertices = project(points, yaw)
  const pixels: Point[] = vertices.map(([x, y]) => [x, -y])
  if (!ctx.getTransform().b) contact(ctx, pixels)
  const faces = []
  for (let i = 0; i < triangles.length; i += 4) {
    const a = triangles[i], b = triangles[i + 1], c = triangles[i + 2]
    if (closed) {
      const [x, y] = pixels[a], [bx, by] = pixels[b], [cx, cy] = pixels[c]
      if ((bx - x) * (cy - y) >= (by - y) * (cx - x)) continue
    }
    const depth = vertices[a][2] + vertices[b][2] + vertices[c][2]
    faces.push({ a, b, c, depth, hue: hues[triangles[i + 3]] })
  }
  faces.sort((a, b) => a.depth - b.depth)
  ctx.lineWidth = .9
  for (const { a, b, c, hue } of faces) {
    ctx.fillStyle = shade(vertices[a], vertices[b], vertices[c], hue)
    ctx.strokeStyle = wire ? '#cef5ff96' : ctx.fillStyle
    path(ctx, [pixels[a], pixels[b], pixels[c]])
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
}
