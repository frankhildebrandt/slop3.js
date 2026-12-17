import { bloom } from '../../examples/post-bloom.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input }) => {
    const pass = bloom()
    return {
      draw(amount) {
        pass.draw(gl, input, amount)
      },
      dispose: pass.dispose,
    }
  }, 'Glow')
}
