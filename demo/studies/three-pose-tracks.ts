import { sway } from '../../examples/three-pose-tracks.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { alpine, hillside } from './alpine.js'
import { paint, wash } from './paint.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const phaseInput = demo.slider('Keyframe', 0, 32, 5)
  const amplitudeInput = demo.slider('Amplitude', 0.13, 1.3, 0.57, 0.01)
  still(demo, [phaseInput, amplitudeInput], (ctx, phase, amplitude) => {
    fitDiagram(ctx)
    alpine(ctx, true)
    const { rotation, position } = sway(amplitude)
    const tip: Point[] = Array.from(rotation.times, (_, i) => {
      const angle = 2 * Math.atan2(rotation.values[i * 4 + 2], rotation.values[i * 4 + 3])
      return [(position.values[i * 3] - Math.sin(angle)) * 118, -(position.values[i * 3 + 1] + Math.cos(angle)) * 118]
    })
    hillside(ctx, [[-246, 165], [-87, 136], [12, 118], [76, 125], [246, 202]],
      wash(ctx, 118, 167, '#fff2d6', '#8196b1', '#344667'))
    stroke(ctx, tip, 3, '#fff4bdab')
    for (const key of tip) marker(ctx, key, 3.4, '#ffe7b0')
    const pole: Point = [0, 118]
    stroke(ctx, [pole, tip[phase]], 10, '#0d2038')
    stroke(ctx, [pole, tip[phase]], 5, gem[4])
    marker(ctx, pole, 12, gem[2])
    glow(ctx, tip[phase], 45, gem[6])
    const [x, y] = tip[phase]
    ctx.translate(x, y)
    ctx.rotate(Math.atan2(-x, pole[1] - y))
    paint(ctx, [[0, 0], [45, 3], [87, -5], [72, 17], [91, 39], [40, 45], [0, 44]],
      wash(ctx, 0, 40, '#ffae49', '#f14531', '#ad2840'))
    paint(ctx, [[42, 3], [87, -5], [72, 17], [91, 39], [40, 45]], '#8a182537')
    stroke(ctx, [[13, 9], [32, 22], [13, 35]], 5, '#fff4d6')
    marker(ctx, [0, 0], 5, '#fff9cf')
    demo.stats({ Seconds: rotation.times[phase].toFixed(2), Keys: rotation.times.length })
  })
}
