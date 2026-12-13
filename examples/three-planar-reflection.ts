import { PlanarReflection } from 'slop3.js/three/planar-reflection'
import { Plane, Vector3, type PerspectiveCamera } from 'three'

/** Keep reflecting meshes on another layer. Render into your texture only when the returned camera is defined. */
export function floorMirror(height: number) {
  const reflection = new PlanarReflection(new Plane(new Vector3(0, 1, 0), -height))
  reflection.camera.layers.set(0)
  return (source: PerspectiveCamera) => {
    const mirror = reflection.update(source)
    if (reflection.clipWebGPU(.01)) return mirror
  }
}
