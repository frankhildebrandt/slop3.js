import { lensWeather } from '../../examples/post-lens-weather.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output }) => {
    const pass = lensWeather()
    return {
      draw(amount, time) {
        pass.draw(gl, input, output, amount, time)
        return output.texture
      },
      dispose: pass.dispose,
    }
  }, 'Rain')
}
