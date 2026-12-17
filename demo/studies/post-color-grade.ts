import { colorGrade } from '../../examples/post-color-grade.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output }) => {
    const pass = colorGrade()
    return {
      displayColor: true,
      draw(amount) {
        pass.draw(gl, input, output, amount)
        return output.texture
      },
      dispose: pass.dispose,
    }
  }, 'Warmth')
}
