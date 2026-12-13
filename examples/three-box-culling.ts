import { BoxCulling } from 'slop3.js/three/box-culling'
import type { Camera, Mesh } from 'three'

/** Call once per view after updating the camera and mesh world matrices. Compute local boxes at load time. */
export function meshFilter() {
  const culling = new BoxCulling()
  let pass = 0
  return (camera: Camera, meshes: readonly Mesh[]) => {
    pass++
    return meshes.filter(mesh => culling.visible(mesh, mesh.geometry, camera, pass))
  }
}
