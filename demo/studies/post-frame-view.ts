import { sunPosition } from '../../examples/post-frame-view.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ camera, depth, star, sun }) => ({
    prepare(amount, _, enabled) {
      if (!enabled) return
      const angle = (amount - .5) * 1.45
      const screen = sunPosition(camera, depth, angle)
      sun.direction.set(Math.sin(angle), .1, -1).normalize()
      star.position.copy(camera.position).addScaledVector(sun.direction, 60)
      star.scale.setScalar(1 + .6 * Math.abs(.5 - screen.x))
    },
    dispose() { star.scale.setScalar(1) },
  }), 'Sun angle')
}
