import { RangePool, type Span } from 'slop3.js/ranges'
import type { DemoContext } from '../context.js'
import { drawing } from '../drawing.js'

const capacity = 20
const palette = ['#2863ed', '#7c55d8', '#087dab', '#e86b19', '#058779', '#142b57']
const height = 54

function row(ctx: CanvasRenderingContext2D, unit: number, y: number, spans: (Span | undefined)[]) {
  ctx.fillStyle = '#dbe6f5'
  ctx.fillRect(0, y, capacity * unit, height)
  ctx.textAlign = 'center'
  ctx.font = '600 16px system-ui'
  for (const [i, span] of spans.entries()) {
    if (!span) continue
    ctx.fillStyle = palette[i]
    ctx.beginPath()
    ctx.roundRect(span.start * unit + 1, y, span.count * unit - 2, height, 6)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.fillText('ABCDEF'[i], (span.start + span.count / 2) * unit, y + 33)
  }
  ctx.font = '500 12px monospace'
  for (let i = 0; i <= capacity; i++) {
    ctx.fillStyle = '#ffffff66'
    ctx.fillRect(i * unit, y + height - 9, 1, 9)
    ctx.fillStyle = '#4c6080'
    if (i % 2 === 0) ctx.fillText(String(i), i * unit, y + height + 20)
  }
}

export default function ranges({ canvas, slider, toggle, frame, stats }: DemoContext) {
  const request = slider('Size of F', 1, 7, 3)
  const releaseB = toggle('Release B', true)
  const releaseD = toggle('Release D', true)
  let previous = ''

  frame(() => {
    const state = [request(), releaseB(), releaseD(), canvas.width, canvas.height].join()
    if (state === previous) return
    previous = state
    const pool = new RangePool(capacity)
    const original = [3, 4, 3, 5, 3].map(size => pool.take(size)!)
    const remaining = original.map((span, i) => {
      if ((i === 1 && releaseB()) || (i === 3 && releaseD())) {
        pool.release(span)
        return undefined
      }
      return span
    })
    const next = pool.take(request())
    const result = [...remaining, next]
    const used = result.reduce((sum, span) => sum + (span?.count ?? 0), 0)
    stats({ Capacity: capacity, Used: used, Free: capacity - used })

    const width = Math.max(300, Math.min(870, canvas.clientWidth * .84))
    const unit = width / capacity
    const ctx = drawing(canvas, width + 56, 350)
    ctx.translate(-width / 2, 0)
    for (const [i, span] of remaining.entries()) {
      if (!span) continue
      ctx.fillStyle = palette[i] + '15'
      ctx.fillRect(span.start * unit + 1, -105 + height, span.count * unit - 2, 132 - height)
    }
    row(ctx, unit, -105, original)
    row(ctx, unit, 27, result)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#203457'
    ctx.font = '600 15px system-ui'
    ctx.fillText('Initial allocation', 0, -122)
    ctx.fillText('After request', 0, 12)
    ctx.textAlign = 'center'
    ctx.fillStyle = next ? '#164dbb' : '#ac4112'
    const message = next ? `F starts at offset ${next.start}` : `No gap fits ${request()} elements`
    ctx.fillText(message, width / 2, 136)
  }, 'on-demand')
}
