import { stroke } from '../core/route-drawing.js'
import { label } from './blocks.js'
import { plate, samples } from './scales.js'

type Pen = CanvasRenderingContext2D

/** Compare levels against full scale. Highlight the part of the recording shown in the scope. */
export function plotSignal(ctx: Pen, data: Float32Array, rate: number) {
  const count = 174, attack = data.subarray(0, 512)
  const envelope = new Float32Array(count)
  for (let i = 0; i < data.length; i++) {
    const bin = Math.floor(i / data.length * count)
    envelope[bin] = Math.max(envelope[bin], Math.abs(data[i]))
  }
  const peak = Math.max(...envelope), scale = Math.max(1, peak)
  const sky = ctx.createLinearGradient(0, -180, 0, 210)
  sky.addColorStop(0, '#0f3443')
  sky.addColorStop(1, '#101029')
  ctx.fillStyle = sky
  ctx.fillRect(-2400, -1500, 4800, 3000)
  plate(ctx, -274, -143, 548, 157, '#041c25ad', 9)
  label(ctx, [-221, -164], 'WAVEFORM', '#9cffe7', 18)
  label(ctx, [198, -164], (1000 * attack.length / rate).toFixed(1) + ' ms', '#d2f5ff', 18)
  for (let i = -10; i <= 10; i++) {
    const x = i * 26
    stroke(ctx, [[x, -133], [x, 4]], i % 2 ? .6 : 1.4, '#a3f1dc32')
  }
  for (let i = -2; i <= 2; i++) {
    const y = i * 33 - 64
    stroke(ctx, [[-260, y], [260, y]], 1.2, i ? '#a3f1dc29' : '#a3f1dc68')
  }
  const wave = samples(attack, -64, 65 / scale, 522)
  stroke(ctx, wave, 12, '#64ffd613')
  stroke(ctx, wave, 6, '#47ffba39')
  stroke(ctx, wave, 2.4, '#8bffe3')

  const span = 522 * attack.length / data.length
  plate(ctx, -261, 34, span, 103, '#ffb57826', 2)
  stroke(ctx, [[-261 + span, 33], [-261 + span, 137]], 1.5, '#ffd79c')
  envelope.forEach((v, i) => {
    const h = Math.max(1, 51 * v / scale)
    plate(ctx, i * 3 - 261, 85 - h, 2.3, h * 2, i * 3 < span ? '#ffe4a8' : '#70bbff', 1)
  })
  label(ctx, [-217, 163], '0 ms', '#ffe4a8', 17)
  label(ctx, [0, 163], data.length + ' samples', '#d2e8ff', 17)
  label(ctx, [210, 163], Math.round(data.length * 1000 / rate) + ' ms', '#d2e8ff', 17)
  return peak
}
