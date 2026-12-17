import { present } from '../../examples/post-present.js'
import type { DemoContext } from '../context.js'
import { curve } from './curve.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output }) => {
    const pass = present()
    const display = curve(gl, input, output, `
      vec3 convertColor(vec3 rgb) {
        return sRGBTransferOETF(vec4(rgb / (.9 + rgb), 1.)).rgb;
      }
    `, {})
    return {
      draw(amount, time) {
        display.render()
        pass.draw(gl, output, amount, time)
        return null
      },
      dispose() { display.dispose(); pass.dispose() },
    }
  }, 'Grain')
}
