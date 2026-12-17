import { GeometryViews } from 'slop3.js/three/geometry-views'
import { BufferAttribute, BufferGeometry, Vector3 } from 'three'
import type { DemoContext } from '../context.js'
import { drawing } from '../drawing.js'

/** Eight corners with unit normals and a distinct color at each vertex. */
function corners() {
  const points = [], normals = [], colors = []
  for (let i = 0; i < 8; i++) {
    const x = i & 1 ? 1 : -1, y = i & 2 ? 1 : -1, z = i & 4 ? 1 : -1
    points.push(x, y, z)
    normals.push(...new Vector3(x, y, z).normalize().multiplyScalar(127).round().toArray())
    colors.push(133 + x * 99, 128 + y * 71, 146 + z * 81)
  }
  return new BufferGeometry()
    .setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
    .setAttribute('normal', new BufferAttribute(new Int8Array(normals), 3, true))
    .setAttribute('color', new BufferAttribute(new Uint8Array(colors), 3, true))
}

function record(ctx: CanvasRenderingContext2D, y: number, values: string[], combined: boolean) {
  ctx.fillStyle = '#fff'
  ctx.strokeStyle = '#c6d6ef'
  ctx.beginPath()
  if (combined) ctx.roundRect(-275, y, 550, 78, 12)
  else for (const x of [-275, 12]) ctx.roundRect(x, y, 263, 78, 12)
  ctx.fill()
  ctx.stroke()
  const compact = ctx.canvas.clientWidth < 560
  for (const [i, value] of values.entries()) {
    const x = (i - 2.5) * 85 + (combined ? 0 : i < 3 ? -16 : 16)
    ctx.fillStyle = i < 3 ? '#245acd' : '#087d75'
    ctx.font = compact ? '600 20px system-ui' : '600 14px system-ui'
    ctx.fillText('XYZRGB'[i], x, y + 25)
    ctx.font = compact ? '600 20px monospace' : '600 17px monospace'
    ctx.fillText(value, x, y + 55)
  }
}

export default function geometryViews({ canvas, frame, slider, stats, toggle, onDispose }: DemoContext) {
  const source = corners()
  const separate = new GeometryViews()
  const combined = new GeometryViews(() => ({ share: ['position'], interleave: ['normal', 'color'] }))
  const vertex = slider('Vertex', 0, 7, 5)
  const interleave = toggle('Interleave normal and color', true)
  onDispose(() => {
    source.dispose()
    combined.dispose()
    separate.dispose()
  })

  let previous = ''
  frame(() => {
    const i = vertex()
    const state = [i, interleave(), canvas.width, canvas.height].join()
    if (state === previous) return
    previous = state
    const view = (interleave() ? combined : separate).get(source)
    const { normal, color } = view.attributes
    const shared = normal.array === color.array
    const raw = [source.attributes.normal, source.attributes.color].flatMap(a => Array.from(a.array.slice(i * 3, i * 3 + 3)))
    const decoded = [normal, color].flatMap(a => [a.getX(i), a.getY(i), a.getZ(i)])
    const ctx = drawing(canvas, 610, 420)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#1c365c'
    ctx.font = canvas.clientWidth < 560 ? '600 21px system-ui' : '600 16px system-ui'
    ctx.fillText('Normal · Int8', -143, -108)
    ctx.fillText('Color · Uint8', 143, -108)
    ctx.fillStyle = 'rgb(' + raw.slice(3).join(',') + ')'
    ctx.beginPath()
    ctx.arc(58, -114, 9, 0, 2 * Math.PI)
    ctx.fill()
    record(ctx, -92, raw.map(String), false)
    ctx.fillStyle = '#43648d'
    ctx.font = canvas.clientWidth < 560 ? '500 20px system-ui' : '500 15px system-ui'
    ctx.fillText('↓    Normalize to Float32    ↓', 0, 19)
    record(ctx, 39, decoded.map(value => value.toFixed(3)), shared)
    ctx.fillStyle = '#1c365c'
    ctx.fillText(shared ? 'One interleaved buffer' : 'Two separate buffers', 0, 145)
    const buffers = new Set(Object.values(view.attributes).map(a => a.array))
    stats({ Vertices: normal.count, 'Source buffers': 3, 'View buffers': buffers.size })
  }, 'on-demand')
}
