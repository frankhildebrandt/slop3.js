import { emulsion } from '../../examples/post-webgpu-grading.js'
import type { DemoContext } from '../context.js'
import { gradeScene } from './courtyard-gpu.js'

export default async function preview(demo: DemoContext) {
  if (demo.backend === 'webgl2') {
    const fallback = await import('./post-color-grade.js')
    if (!demo.signal.aborted) fallback.default(demo)
    return
  }
  await gradeScene(demo, 'Exposure', ({ color, amount, aspect }) =>
    emulsion(color, amount.mul(1.7).add(.2), aspect), true)
}
