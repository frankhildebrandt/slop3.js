import { motionBlur } from '../../examples/post-motion-blur.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output, camera, view }) => {
    const pass = motionBlur(view)
    return {
      historyFrames: 1,
      prepare(amount, time) {
        camera.rotateY(.16 * amount * Math.sin(time * 6))
        camera.updateMatrixWorld()
      },
      draw(amount) {
        pass.draw(gl, input, output, amount)
        return output.texture
      },
      dispose: pass.dispose,
    }
  }, 'Motion')
}
