import { textureSlot } from 'slop3.js/three/screen-pass'
import { curve } from './curve.js'
import { autoExposure } from '../../examples/post-auto-exposure.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output, key }) => {
    const pass = autoExposure()
    const gain = textureSlot()
    const transform = curve(gl, input, output, `
      uniform sampler2D exposure;
      vec3 convertColor(vec3 rgb) { return rgb * texture2D(exposure, vec2(.5)).r; }
    `, { exposure: gain })
    return {
      prepare(amount) { key.intensity = .2 + amount * 10 },
      draw(_, time) {
        gain.value = pass.draw(gl, input, time)
        return transform.render()
      },
      dispose: () => { transform.dispose(); pass.dispose() },
    }
  }, 'Sun intensity')
}
