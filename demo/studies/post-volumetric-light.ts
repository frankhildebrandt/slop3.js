import { volumetricLight } from '../../examples/post-volumetric-light.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output, camera, view, width, height }) => {
    const pass = volumetricLight(view, width, height)
    return {
      draw(amount) {
        pass.draw(gl, input, output, amount, camera)
        return output.texture
      },
      dispose: pass.dispose,
    }
  }, 'Density')
}
