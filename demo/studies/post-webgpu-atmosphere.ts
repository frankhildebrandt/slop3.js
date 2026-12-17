import { shafts } from '../../examples/post-webgpu-atmosphere.js'
import type { DemoContext } from '../context.js'
import { gradeScene } from './courtyard-gpu.js'

export default async function preview(demo: DemoContext) {
  if (demo.backend === 'webgl2') {
    const fallback = await import('./post-volumetric-light.js')
    if (!demo.signal.aborted) fallback.default(demo)
    return
  }
  let pass: ReturnType<typeof shafts> | undefined
  let update: (mist: number) => void
  demo.onDispose(() => pass?.dispose())
  await gradeScene(demo, 'Density', ({ color, depth, art }) => {
    pass?.dispose()
    const atmosphere = pass = shafts(color, depth)
    update = mist => atmosphere.update(art.camera, { sun: art.sun, shadow: null, wetness: .45, mist })
    return atmosphere.color
  }, false, value => update(value))
}
