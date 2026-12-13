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

function table(ctx: CanvasRenderingContext2D, data: Float32Array) {
  ctx.font = '600 13px system-ui'
  ctx.fillStyle = '#235ce5'
  ctx.fillText('view   ·   mat4x4f', -116, -125)
  ctx.fillStyle = '#087e83'
  ctx.fillText('tint   ·   vec4f', -116, 88)
  for (let row = 0; row < 5; row++) {
    const y = row * 42 - 114 + (row === 4 ? 44 : 0)
    ctx.beginPath()
    ctx.roundRect(-124, y, 300, 37, 6)
    ctx.fillStyle = row === 4 ? '#ccf4ed' : '#e1ebff'
    ctx.fill()
    ctx.font = '500 15px monospace'
    ctx.fillStyle = '#536685'
    ctx.fillText(row * 16 + ' B', -175, y + 24)
    ctx.fillStyle = '#162d52'
    for (let i = 0; i < 4; i++) ctx.fillText(data[4 * row + i].toFixed(2), i * 74 - 110, y + 24)
  }
}

export default function uniformBlock({ canvas, frame, slider, stats }: DemoContext) {
  const angle = slider('Rotation', -180, 180, -35)
  const offset = slider('Translation', -.4, .4, .18, .01)
  const mix = slider('Tint mix', 0, 1, .25, .01)
  const block = cameraBlock()
  stats({ Fields: 2, Floats: block.data.length, Size: cameraLayout.byteLength + ' B' })
  let previous = ''
  frame(() => {
    const state = [angle(), offset(), mix(), canvas.width, canvas.height].join()
    if (previous === state) return
    previous = state
    const t = angle() * Math.PI / 180, c = Math.cos(t), s = Math.sin(t)
    block.update([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, offset(), 0, 0, 1], .12, .32 + mix() * .5, 1 - mix() * .35)
    const stacked = canvas.width < canvas.height * 1.25
    const ctx = stacked ? drawing(canvas, 400, 625) : drawing(canvas, 740, 380)
    ctx.translate(stacked ? 0 : -202, stacked ? -159 : 0)
    preview(ctx, block.data)
    ctx.translate(stacked ? 0 : 343, stacked ? 300 : 0)
    table(ctx, block.data)
  })
}
