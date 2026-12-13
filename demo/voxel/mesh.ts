import { cubeFaces, SurfaceBuffer } from 'slop3.js/voxel/surfaces'
import { island, key } from './island.js'

/** Bake directional light and short cast shadows into the color of each exposed face. */
function shade(color: number, brightness: number) {
  if (color === 0xffef82 || color === 0xffed91) brightness = 1
  const r = (color >> 16) * brightness
  const g = (color >> 8 & 255) * brightness
  const b = (color & 255) * brightness + 36 * (1 - brightness)
  return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`
}

export function terrain(trees: number, water: number, cull: boolean) {
  const blocks = island(trees, water)
  const surface = new SurfaceBuffer(cubeFaces)
  const colors: string[] = []
  for (const block of blocks.values()) {
    const { x, y, z } = block
    surface.cuboid(x, y, z, [[0, 0, 0], [1, 1, 1]], ([dx, dy, dz]) => {
      if (cull && blocks.has(key(x + dx, y + dy, z + dz))) return
      let light = dy === 1 ? 1 : dx === 1 ? .69 : .9
      if (dy === 1 || dz === 1) {
        for (let step = 1; step <= 9; step++) {
          if (blocks.has(key(x + dx - Math.round(step * .46), y + step, z + dz + Math.round(step * .54)))) {
            light *= .78
            break
          }
        }
      }
      colors.push(shade(block.color, light))
      return 0
    })
  }
  return { mesh: surface.pack()!, colors, count: blocks.size }
}

/** With unit cubes, sorting by signed grid coordinates puts every occluder after its neighbors. */
export function paint(ctx: CanvasRenderingContext2D, { mesh, colors }: ReturnType<typeof terrain>,
  yaw: number, pitch: number, scale: number, wire: boolean) {
  const { positions, normals, indices } = mesh
  const sin = Math.sin(yaw), cos = Math.cos(yaw)
  const up = Math.sin(pitch), forward = Math.cos(pitch) * .89
  const faces: { first: number, depth: number }[] = []
  let min = Infinity, max = -Infinity
  for (let first = 0; first < indices.length; first += 6) {
    const i = indices[first] * 3
    if (normals[i] * sin + normals[i + 1] * Math.tan(pitch) + normals[i + 2] * cos <= 0) continue
    const x = positions[i] + positions[i + 6]
    const y = positions[i + 1] + positions[i + 7]
    const z = positions[i + 2] + positions[i + 8]
    const v = (up * ((x - 1) * sin + (z - 1) * cos) - forward * y) / 2
    min = Math.min(min, v)
    max = Math.max(max, v)
    faces.push({ first, depth: x * Math.sign(sin) + y + z * Math.sign(cos) })
  }
  faces.sort((a, b) => a.depth - b.depth)
  const { width, height } = ctx.canvas
  const unit = scale * Math.min(width / 44, height / (max - min + 5))
  ctx.translate(width / 2, height / 2 - unit * (min + max) / 2)
  function corner(index: number) {
    const i = indices[index] * 3
    const x = positions[i] - .5, y = positions[i + 1], z = positions[i + 2] - .5
    ctx.lineTo(unit * (x * cos - z * sin), unit * (up * (x * sin + z * cos) - forward * y))
  }
  ctx.lineWidth = .8
  ctx.lineJoin = 'round'
  for (const { first } of faces) {
    ctx.beginPath()
    for (const offset of [0, 1, 2, 5]) corner(first + offset)
    ctx.closePath()
    ctx.fillStyle = colors[first / 6]
    ctx.strokeStyle = wire ? '#142c52' : ctx.fillStyle
    ctx.fill()
    ctx.stroke()
    if (wire) {
      ctx.beginPath()
      corner(first)
      corner(first + 2)
      ctx.stroke()
    }
  }
}
