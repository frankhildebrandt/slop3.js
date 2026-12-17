import { lensFlare } from '../../examples/post-lens-flare.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output, view, width, height }) => {
    const pass = lensFlare(view, width, height)
    return {
      draw() {
        pass.draw(gl, input, output)
        return output.texture
      },
      dispose: pass.dispose,
    }
  })
}
