import { IndexedPass, StaticGeometry } from 'slop3.js/three/batches'
import type { MeshBasicNodeMaterial, WebGPURenderer } from 'three/webgpu'

/**
 * Reserve one material for fixed, translation-only indexed meshes with position, normal and UV.
 * Use the renderer's own device. Dispose source geometries on unload and detach between frames.
 */
export function batchMeshes(renderer: WebGPURenderer, device: GPUDevice, material: MeshBasicNodeMaterial) {
  if (renderer.getRenderObjectFunction()) throw new Error('Expected an unused render object hook.')
  const layout = { position: 3, normal: 3, uv: 2 }
  const storage = new StaticGeometry(device, layout, 65_536, 131_072, 2_048, 'pull')
  const batched = material.clone()
  storage.prepare(batched)
  const pass = new IndexedPass(renderer, device, storage, (mesh, scene, camera, lights, clipping) => {
    renderer.renderObject(mesh, scene, camera, mesh.geometry, mesh.material, null, lights, clipping)
  })
  renderer.setRenderObjectFunction((object, scene, camera, geometry, source, group, lights, clipping, id) => {
    if (source === material && !group && !id && !scene.overrideMaterial &&
      pass.append(geometry, object, scene, camera, batched, lights, clipping)) return
    pass.flush()
    renderer.renderObject(object, scene, camera, geometry, source, group, lights, clipping, id)
  })
  return () => {
    renderer.setRenderObjectFunction(null)
    pass.dispose()
    batched.dispose()
  }
}
