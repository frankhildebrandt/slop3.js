import { meter } from '../../examples/post-webgpu-temporal.js'
import type { DemoContext } from '../context.js'
import { gradeScene } from './courtyard-gpu.js'

export default async function preview(demo: DemoContext) {
  if (demo.backend === 'webgl2') {
    const fallback = await import('./post-auto-exposure.js')
    if (!demo.signal.aborted) fallback.default(demo)
    return
  }
  await gradeScene(demo, 'Sun intensity', ({ passes, color, dt, valid }) =>
    meter(passes, color, dt, valid))
}
