import { sunLens } from 'slop3.js/post/webgpu-light'
import type { Node, TextureNode } from 'three/webgpu'
import { uv, vec3 } from 'three/tsl'

export function shafts(color: TextureNode, depth: TextureNode, sun: Node<'vec2'>) {
  const optics = sunLens({ lightShafts: 'on', lensFlare: 'on' })
  const glow = optics(color, depth, uv(), sun, vec3(1, .7, .3))
  return color.rgb.add(vec3(glow))
}
