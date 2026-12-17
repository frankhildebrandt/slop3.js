import { cameraBlock, cameraLayout } from '../../examples/webgpu-uniform-block.js'
import type { DemoContext } from '../context.js'
import { drawing, path } from '../drawing.js'

/** Use the same float32 words for the preview and for the byte-offset table. */
function preview(ctx: CanvasRenderingContext2D, data: Float32Array) {
  ctx.save()
  ctx.strokeStyle = '#cbd7ec'
  for (let i = -120; i <= 120; i += 30) {
    path(ctx, [[-120, i], [120, i]])
    ctx.stroke()
    path(ctx, [[i, -120], [i, 120]])
    ctx.stroke()
  }
  ctx.transform(data[0], data[1], data[4], data[5], data[12] * 100, data[13] * 100)
  path(ctx, [[-65, -52], [83, 0], [-65, 52], [-33, 0]])
  ctx.closePath()
  ctx.fillStyle = 'rgb(' + data.slice(16, 19).map(n => Math.round(n * 255)).join(' ') + ')'
  ctx.fill()
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 4
  ctx.stroke()
  ctx.restore()
}

function table(ctx: CanvasRenderingContext2D, data: Float32Array, changed: Set<number>) {
  ctx.font = '600 17px system-ui'
  ctx.fillStyle = '#235ce5'
  ctx.fillText('view  ·  mat4x4f  ·  column-major', -124, -125)
  ctx.fillStyle = '#087e83'
  ctx.fillText('tint  ·  vec4f  ·  RGBA', -124, 88)
  ctx.font = '500 18px monospace'
  for (let row = 0; row < 5; row++) {
    const y = row * 42 - 114 + (row === 4 ? 44 : 0)
    ctx.beginPath()
    ctx.roundRect(-124, y, 300, 37, 6)
    ctx.fillStyle = row === 4 ? '#ccf4ed' : '#e1ebff'
    ctx.fill()
    ctx.fillStyle = '#536685'
    ctx.textAlign = 'right'
    ctx.fillText(row * 16 + ' B', -132, y + 25)
    ctx.textAlign = 'center'
    for (let i = 0; i < 4; i++) {
      const index = 4 * row + i
      const x = i * 74 - 85
      if (changed.has(index)) {
        ctx.beginPath()
        ctx.roundRect(x - 34, y + 3, 68, 31, 5)
        ctx.fillStyle = row === 4 ? '#087e83' : '#235ce5'
        ctx.fill()
      }
      ctx.fillStyle = changed.has(index) ? 'white' : '#162d52'
      ctx.fillText(data[index].toFixed(2), x, y + 25)
    }
  }
}

export default function uniformBlock({ canvas, frame, slider, stats }: DemoContext) {
  const angle = slider('Rotation', -180, 180, -35)
  const offset = slider('Translation', -.4, .4, .18, .01)
  const mix = slider('Tint mix', 0, 1, .25, .01)
  const block = cameraBlock()
  const changed = new Set<number>()
  let previous = ''
  let previousInputs = ''
  frame(() => {
    const inputs = [angle(), offset(), mix()].join()
    const state = [inputs, canvas.width, canvas.height].join()
    if (previous === state) return
    previous = state
    if (inputs !== previousInputs) {
      const before = block.data.slice()
      const t = angle() * Math.PI / 180, c = Math.cos(t), s = Math.sin(t)
      block.update([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, offset(), 0, 0, 1], .12, .32 + mix() * .5, 1 - mix() * .35)
      changed.clear()
      if (previousInputs) block.data.forEach((value, i) => {
        if (value !== before[i]) changed.add(i)
      })
      previousInputs = inputs
      stats({ Floats: block.data.length, Size: cameraLayout.byteLength + ' B', 'Changed floats': changed.size })
    }
    const stacked = canvas.width < canvas.height * 1.15
    const ctx = stacked ? drawing(canvas, 384, 550) : drawing(canvas, 740, 340)
    ctx.save()
    ctx.translate(stacked ? 0 : -207, stacked ? -150 : 0)
    if (stacked) ctx.scale(.85, .85)
    preview(ctx, block.data)
    ctx.restore()
    ctx.translate(stacked ? 0 : 145, stacked ? 115 : 0)
    table(ctx, block.data, changed)
  }, 'on-demand')
}
