import { edgeSmoothing } from '../../examples/post-edge-smoothing.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output }) => {
    const pass = edgeSmoothing()
    return {
      draw() {
        pass.draw(gl, input, output)
        return output.texture
      },
      dispose: pass.dispose,
    }
  })
}
