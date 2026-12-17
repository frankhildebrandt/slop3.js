import { shafts } from '../../examples/post-webgpu-light.js'
import type { DemoContext } from '../context.js'
import { gradeScene } from './courtyard-gpu.js'

export default async function preview(demo: DemoContext) {
  if (demo.backend === 'webgl2') {
    const fallback = await import('./post-light-shafts.js')
    if (!demo.signal.aborted) fallback.default(demo)
    return
  }
  await gradeScene(demo, 'Sun travel', ({ color, depth, sun }) =>
    shafts(color, depth, sun))
}
