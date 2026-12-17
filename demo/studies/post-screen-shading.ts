import { screenShading } from '../../examples/post-screen-shading.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output, view }) => {
    const pass = screenShading(view)
    return {
      draw() {
        pass.draw(gl, input, output)
        return output.texture
      },
      dispose: pass.dispose,
    }
  })
}
