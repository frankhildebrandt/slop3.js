import { rain } from '../../examples/post-webgpu-lens.js'
import type { DemoContext } from '../context.js'
import { gradeScene } from './courtyard-gpu.js'

export default async function preview(demo: DemoContext) {
  if (demo.backend === 'webgl2') {
    const fallback = await import('./post-lens-weather.js')
    if (!demo.signal.aborted) fallback.default(demo)
    return
  }
  await gradeScene(demo, 'Rain', ({ color, clock, amount, aspect }) =>
    rain(color, clock, amount, aspect))
}
