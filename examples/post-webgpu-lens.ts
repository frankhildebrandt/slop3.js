import { wetLens } from 'slop3.js/post/webgpu-lens'
import type { Node, TextureNode } from 'three/webgpu'
import { vec3 } from 'three/tsl'

export function rain(color: TextureNode, seconds: Node<'float'>, amount: Node<'float'>, aspect: number) {
  return wetLens(color, aspect, seconds, vec3(amount, 0, 0))
}
