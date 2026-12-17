import { grade } from 'slop3.js/post/webgpu-grading'
import type { Node, TextureNode } from 'three/webgpu'

export function emulsion(color: TextureNode, gain: Node<'float'>, aspect: number) {
  return grade(color, undefined, {
    exposure: 0, saturation: 1, contrast: 1, imageLook: 'filmic', whiteBalance: .25,
  }, { chromaticAberration: 'off', nightVision: 'off', filmLook: 'analog', vignette: 'on' }, aspect, gain)
}
