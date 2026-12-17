import { ScreenPainter, screenMaterial, textureSlot } from 'slop3.js/three/screen-pass'
import { corners } from '../../examples/three-depth-occlusion.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  const depthView = demo.toggle('Occlusion only', false)
  exhibit(demo, ({ gl, scene, camera, depth, input, output }) => {
    const { effect } = corners(scene, camera, depth, devicePixelRatio)
    const painter = new ScreenPainter()
    const mask = textureSlot()
    const shade = screenMaterial('Contact light', /* glsl */ `
      varying vec2 vUv;
      uniform sampler2D image;
      uniform sampler2D occlusion;
      void main() {
        vec3 color = texture2D(image, vUv).rgb;
        float visibility = texture2D(occlusion, vUv).r;
        gl_FragColor = vec4(color * mix(.18, 1., visibility), 1.);
      }
    `, { image: { value: input.texture }, occlusion: mask })
    return {
      draw() {
        effect.render(gl, input)
        mask.value = effect.texture
        if (depthView()) return effect.texture
        painter.draw(gl, shade, output)
        return output.texture
      },
      dispose() {
        painter.dispose()
        shade.dispose()
        effect.dispose()
      },
    }
  })
}
