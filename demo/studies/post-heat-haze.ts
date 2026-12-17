import { heatHaze } from '../../examples/post-heat-haze.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output, view }) => {
    const pass = heatHaze(view)
    return {
      draw(_, time) {
        pass.draw(gl, input, output, time)
        return output.texture
      },
      dispose: pass.dispose,
    }
  })
}
