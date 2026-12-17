import { filters } from '../../examples/webgpu-samplers.js'
import type { DemoContext } from '../context.js'
import textureBindings from '../gpu/texture-bindings.js'

export default function preview(demo: DemoContext) {
  return textureBindings(demo, device => filters(device, 4))
}
