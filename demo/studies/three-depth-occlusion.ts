import { corners } from '../../examples/three-depth-occlusion.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  const depthView = demo.toggle('Occlusion only', false)
  exhibit(demo, ({ gl, scene, camera, depth, input }) => {
    const { effect } = corners(scene, camera, depth, devicePixelRatio)
    return {
      draw() {
        effect.render(gl, input)
        return depthView() ? effect.texture! : input.texture
      },
      dispose: () => effect.dispose(),
    }
  })
}
