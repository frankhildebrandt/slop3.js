import { Frustum, type Bounds } from 'slop3.js/frustum'
import type { DemoContext } from '../context.js'
import { drawing, path, type Point } from '../drawing.js'

const box: Bounds = [[-9, -7, -9], [9, 7, 9]]
const near = 35

/** Oblique view of the XZ plane, with positive Z towards the viewer. */
function project(x: number, z: number): Point {
  return [x + (z + 200) * .2, 168 + z * .86]
}

function cuboid(ctx: CanvasRenderingContext2D, x: number, z: number, visible: boolean) {
  const [left, front] = project(x - 9, z + 9)
  const [backLeft, back] = project(x - 9, z - 9)
  const top = front - 14
  ctx.fillStyle = visible ? '#1946b4' : '#a2b6d3'
  ctx.fillRect(left, top, 18, 14)
  path(ctx, [[left, top], [backLeft, back - 14], [backLeft, back], [left, front]])
  ctx.fillStyle = visible ? '#2d6df0' : '#bbcce2'
  ctx.fill()
  path(ctx, [[left, top], [backLeft, back - 14], [backLeft + 18, back - 14], [left + 18, top]])
  ctx.fillStyle = visible ? '#66b4ff' : '#d9e5f4'
  ctx.fill()
}

export default function frustum({ canvas, slider, toggle, frame, stats }: DemoContext) {
  const fov = slider('Field of view (°)', 24, 74, 62)
  const distance = slider('Far plane', 100, 380, 340)
  const pan = toggle('Pan camera', true)
  const camera = new Frustum()
  let time = 0

  frame(dt => {
    if (pan()) time += dt
    const eye = 54 * Math.sin(time * .8)
    const slope = Math.tan(fov() * Math.PI / 360)
    const far = distance(), depth = far / (near - far)
    camera.update([
      1 / slope, 0, 0, 0,
      0, 1 / slope, 0, 0,
      0, 0, depth, -1,
      0, 0, near * depth, 0,
    ], [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -eye, 0, 0, 1])

    const ctx = drawing(canvas, 810, 415)
    const corner = (z: number, side: number) => project(eye + side * z * slope, -z)
    const footprint = [corner(near, -1), corner(far, -1), corner(far, 1), corner(near, 1)]
    path(ctx, footprint)
    ctx.fillStyle = '#2481ff24'
    ctx.fill()

    let visible = 0, total = 0
    for (let z = -390; z <= -30; z += 36) {
      for (let x = -324; x <= 324; x += 36) {
        const hit = camera.intersects(box, x, 0, z)
        cuboid(ctx, x, z, hit)
        if (hit) visible++
        total++
      }
    }
    stats({ Visible: visible, Culled: total - visible, Total: total })

    path(ctx, footprint)
    ctx.closePath()
    ctx.lineWidth = 2
    ctx.strokeStyle = '#1d5fe6'
    ctx.stroke()
    const [x, y] = project(eye, 0)
    path(ctx, [footprint[0], [x, y], footprint[3]])
    ctx.setLineDash([4, 4])
    ctx.stroke()
    ctx.setLineDash([])
    path(ctx, [[x - 2, y - 14], [x + 14, y + 11], [x, y + 7], [x - 11, y + 11]])
    ctx.closePath()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.fillStyle = '#f97316'
    ctx.fill()
  })
}
