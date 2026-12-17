import { indirectLight } from '../../examples/post-indirect-light.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output, view, width, height }) => {
    const pass = indirectLight(view, width, height)
    return {
      draw(amount) {
        pass.draw(gl, input, output, amount)
        return output.texture
      },
      dispose: pass.dispose,
    }
  }, 'Bounce')
}
