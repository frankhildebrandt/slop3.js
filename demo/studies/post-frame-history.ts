import { frameHistory } from '../../examples/post-frame-history.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, camera, view, width, height }) => {
    const pass = frameHistory(view, width, height)
    return {
      draw() {
        return pass.draw(gl, input, camera).reflectionHistory.value!
      },
      dispose: pass.dispose,
    }
  })
}
