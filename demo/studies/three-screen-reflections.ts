import { FrameHistory } from 'slop3.js/post/frame-history'
import { mirror } from '../../examples/three-screen-reflections.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, camera, width, height, input, view, water, floor }) => {
    const history = new FrameHistory(view)
    history.setSize(width, height)
    const surface = water.material = floor.clone()
    const reflections = mirror(history, surface)
    return {
      historyFrames: 1,
      prepare(amount, _, enabled) {
        surface.roughness = .03 + .3 * amount
        surface.metalness = .7
        reflections.set(enabled)
        history.prepare(enabled, camera)
      },
      draw() { history.capture(gl, input.texture, camera) },
      dispose() {
        water.material = floor
        surface.dispose()
        history.dispose()
      },
    }
  }, 'Roughness', .12)
}
