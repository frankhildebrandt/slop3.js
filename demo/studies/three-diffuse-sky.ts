import { skylight } from '../../examples/three-diffuse-sky.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, scene, camera, sky, ambient }) => {
    const probe = skylight(scene, sky)
    ambient.intensity = .22
    return {
      prepare(amount, time, enabled) {
        sky.material.color.setHSL(amount, 1, .7).multiplyScalar(1.7)
        probe.update(gl, camera.position, time, enabled)
      },
      dispose: probe.dispose,
    }
  }, 'Sky hue', .55)
}
