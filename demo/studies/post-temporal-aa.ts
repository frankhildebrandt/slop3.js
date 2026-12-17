import { temporalAntialiasing } from '../../examples/post-temporal-aa.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, camera, view, width, height }) => {
    view.temporal = true
    const pass = temporalAntialiasing(view, width, height)
    return {
      historyFrames: 7,
      prepare(_, __, enabled) {
        if (enabled) pass.jitter(camera)
      },
      draw() {
        return pass.draw(gl, input).texture
      },
      dispose: pass.dispose,
    }
  })
}
