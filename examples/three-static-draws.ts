import { StaticDraws } from 'slop3.js/three/static-draws'
import type { NodeMaterial, Scene, WebGPURenderer } from 'three/webgpu'

/** Reserve a material for static meshes in one scene. Install before compiling or rendering it. */
export function reuseDraws(renderer: WebGPURenderer, scene: Scene, material: NodeMaterial) {
  if (renderer.getRenderObjectFunction()) throw new Error('Expected an unused render object hook.')
  const draws = new StaticDraws(renderer.backend)
  draws.prepare(material)
  const render: NonNullable<ReturnType<WebGPURenderer['getRenderObjectFunction']>> =
    (object, world, camera, geometry, source, group, lights, clipping, id) => {
      if (world === scene && !world.overrideMaterial && source === material && !group && !id &&
        draws.submit(renderer.info, object, geometry, source, camera, lights, clipping)) return
      renderer.renderObject(object, world, camera, geometry, source, group, lights, clipping, id)
    }
  renderer.setRenderObjectFunction(render)
  return () => {
    if (renderer.getRenderObjectFunction() === render) renderer.setRenderObjectFunction(null)
    draws.dispose()
  }
}
