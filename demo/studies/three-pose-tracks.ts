import { sway } from '../../examples/three-pose-tracks.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { polygon } from '../terrain/drawing.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const phaseInput = demo.slider('Keyframe', 0, 32, 5)
  const amplitudeInput = demo.slider('Amplitude', 0.13, 1.3, 0.57, 0.01)
  still(demo, [phaseInput, amplitudeInput], (ctx, phase, amplitude) => {
    fitDiagram(ctx)
    const { rotation, position } = sway(amplitude)
    const tip: Point[] = Array.from(rotation.times, (_, i) => {
      const angle = 2 * Math.atan2(rotation.values[i * 4 + 2], rotation.values[i * 4 + 3])
      return [(position.values[i * 3] - Math.sin(angle)) * 118, -(position.values[i * 3 + 1] + Math.cos(angle)) * 118]
    })
    stroke(ctx, tip, 3, gem[0])
    const pole: Point = [0, 118]
    stroke(ctx, [pole, tip[phase]], 9, gem[4])
    marker(ctx, pole, 12, gem[2])
    glow(ctx, tip[phase], 45, gem[6])
    const [x, y] = tip[phase]
    polygon(ctx, [[x, y], [x + 54, y + 24], [x, y + 42]], gem[3])
    demo.stats({ Seconds: rotation.times[phase].toFixed(2), Keys: rotation.times.length })
  })
}
