import { AmbientOcclusion, occlusionScale } from 'slop3.js/three/depth-occlusion'
import type { PerspectiveCamera, Scene, DepthTexture } from 'three'

export function corners(scene: Scene, camera: PerspectiveCamera, depth: DepthTexture, density: number) {
  const effect = new AmbientOcclusion()
  effect.configure('high', scene, camera, depth, depth.image.width, depth.image.height, density)
  return { effect, scale: occlusionScale('high', density) }
}
