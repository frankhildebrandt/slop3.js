import { depthOfField } from '../../examples/post-depth-of-field.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output, view }) => {
    const pass = depthOfField(view)
    return {
      draw(amount, time) {
        pass.draw(gl, input, output, amount, time)
        return output.texture
      },
      dispose: pass.dispose,
    }
  }, 'Focus')
}
