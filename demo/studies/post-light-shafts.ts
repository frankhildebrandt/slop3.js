import { lightShafts } from '../../examples/post-light-shafts.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output, view, width, height }) => {
    const pass = lightShafts(view, width, height)
    return {
      draw() {
        pass.draw(gl, input, output)
        return output.texture
      },
      dispose: pass.dispose,
    }
  })
}
