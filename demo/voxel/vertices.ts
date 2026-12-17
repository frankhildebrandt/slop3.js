import { cubeFaces, SurfaceBuffer } from 'slop3.js/voxel/surfaces'
import { VoxelVertices } from 'slop3.js/voxel/vertices'
import type { DemoContext } from '../context.js'
import { drawing, path, type Point } from '../drawing.js'

const fields = ['Position X', 'Position Y', 'Position Z', 'Origin XYZ', 'Texture U', 'Texture V', 'Normal XYZ', 'RGB + sky']
const accents = ['#235ce5', '#235ce5', '#235ce5', '#8050c8', '#089a9a', '#089a9a', '#d5631e', '#c0397d']

/** Orient the cube so the face owning this vertex is always visible. */
function cube(ctx: CanvasRenderingContext2D, vertex: number, positions: Float32Array) {
  const selected = Math.floor(vertex / 4)
  const [nx, ny, nz] = cubeFaces[selected].normal
  const angle = Math.atan2(nx, nz) + .62
  const a = Math.cos(angle), b = Math.sin(angle)
  const tilt = ny < 0 ? -.54 : .54
  function project(index: number): Point {
    const x = positions[index * 3] - 4
    const y = positions[index * 3 + 1] - 4
    const z = positions[index * 3 + 2] - 4
    return [23 * (x * a - z * b), 23 * (tilt * (x * b + z * a) - y * .84)]
  }
  for (const [face, { normal: [x, y, z] }] of cubeFaces.entries()) {
    if (x * b + z * a + y * tilt <= 0) continue
    const points = [0, 1, 2, 3].map(i => project(4 * face + i))
    path(ctx, points)
    ctx.closePath()
    ctx.fillStyle = face === selected ? '#367fff' : y ? '#9ecfff' : '#1c46ae'
    ctx.fill()
    ctx.strokeStyle = '#ffffffba'
    ctx.lineWidth = 2
    ctx.stroke()
  }
  const [x, y] = project(vertex)
  ctx.beginPath()
  ctx.arc(x, y, 10, 0, Math.PI * 2)
  ctx.fillStyle = '#ff822d'
  ctx.fill()
  ctx.lineWidth = 4
  ctx.stroke()
}

/** Read back all eight words of the selected record, with signed packed normals. */
function values(words: Uint32Array, hex: boolean) {
  if (hex) return Array.from(words, word => '0x' + word.toString(16).padStart(8, '0'))
  const floats = new Float32Array(words.buffer, words.byteOffset, words.length)
  const normal = new Int8Array(words.buffer, words.byteOffset + 24, 3)
  const color = new Uint8Array(words.buffer, words.byteOffset + 28, 4)
  return [floats[0], floats[1], floats[2], `${(words[3] << 22 >> 22) * 16}, 0, 0`,
    floats[4], floats[5], normal.join(', '), color.join(' ')]
}

function record(ctx: CanvasRenderingContext2D, words: Uint32Array, hex: boolean) {
  for (const [index, value] of values(words, hex).entries()) {
    const x = index % 2 * 171 - 166, y = Math.floor(index / 2) * 69 - 133
    ctx.beginPath()
    ctx.roundRect(x, y, 161, 60, 8)
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.strokeStyle = '#d5deee'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.fillStyle = accents[index]
    ctx.font = '600 13px system-ui'
    ctx.fillText(fields[index], x + 12, y + 22)
    ctx.fillStyle = '#162d52'
    ctx.font = '500 15px monospace'
    ctx.fillText(String(value), x + 12, y + 45)
  }
}

export default function vertices({ canvas, stats, slider, toggle, frame }: DemoContext) {
  const surface = new SurfaceBuffer(cubeFaces)
  surface.cuboid(0, 0, 0, [[0, 0, 0], [8, 8, 8]], () => 0)
  const mesh = surface.pack()!
  const layout = new VoxelVertices(16)
  const count = mesh.positions.length / 3
  const vertex = slider('Vertex index', 0, count - 1, 18)
  const origin = slider('Section X', -4, 4, 1)
  const hex = toggle('Hex words', false)
  let previous = ''
  frame(() => {
    const state = [vertex(), origin(), hex(), canvas.width, canvas.height].join()
    if (state === previous) return
    previous = state
    const words = layout.pack(mesh, origin() * 16, 0, 0)
    const offset = vertex() * layout.byteStride
    stats({ Vertices: count, Stride: layout.byteStride + ' B', Offset: offset + ' B' })
    const stacked = canvas.width < canvas.height * 1.25
    const ctx = stacked ? drawing(canvas, 380, 625) : drawing(canvas, 745, 397)
    ctx.save()
    if (stacked) {
      ctx.translate(0, -118)
      ctx.scale(.73, .73)
    } else ctx.translate(-190, 10)
    cube(ctx, vertex(), mesh.positions)
    ctx.restore()
    ctx.translate(stacked ? 0 : 178, stacked ? 146 : 10)
    record(ctx, words.subarray(offset / 4, (offset + layout.byteStride) / 4), hex())
  }, 'on-demand')
}
