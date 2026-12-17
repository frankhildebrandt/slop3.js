import { adaptExposure } from 'slop3.js/post/webgpu-temporal'
import type { FullscreenPasses } from 'slop3.js/three/fullscreen-passes'
import type { Node, TextureNode } from 'three/webgpu'

export function meter(passes: FullscreenPasses, image: TextureNode, dt: Node<'float'>, valid: Node<'float'>) {
  const gain = adaptExposure(passes, image, dt, valid)
  return image.rgb.mul(gain)
}
