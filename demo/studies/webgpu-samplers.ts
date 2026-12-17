import { filters } from '../../examples/webgpu-samplers.js'
import type { DemoContext } from '../context.js'
import textureBindings from '../gpu/texture-bindings.js'

export default function preview(demo: DemoContext) {
  return textureBindings(demo, device => {
    const repeat = demo.toggle('Repeat at seams', true)
    const samplers = filters(device, 4)
    return () => repeat() ? samplers.detail : samplers.face
  })
}
