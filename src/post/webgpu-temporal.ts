import type { FullscreenPasses } from '../three/fullscreen-passes.js'
import type { Node, TextureNode } from 'three/webgpu'
import { sampler, texture, uv, vec3, wgslFn } from 'three/tsl'
import { adaptWgsl } from '../webgpu/auto-exposure.js'
import { temporalWgsl } from '../webgpu/temporal-resolve.js'

const temporal = /* @__PURE__ */ wgslFn<Node[]>(temporalWgsl)
const adapt = /* @__PURE__ */ wgslFn<Node[]>(adaptWgsl)

/** Resolve a reprojected frame before copying the result to dedicated history. */
export function resolveTemporal(passes: FullscreenPasses, image: TextureNode, depth: Node<'float'>,
  reprojection: Node<'mat4'>, valid: Node<'float'>) {
  const history = passes.buffer()
  const color = passes.write(temporal(image, texture(history.texture), sampler(image), uv(), depth, reprojection, valid))
  passes.pass(color, history)
  return color
}

/** Adapt luminance using two independent one-pixel targets so the previous value stays readable. */
export function adaptExposure(passes: FullscreenPasses, image: TextureNode, elapsed: Node<'float'>, valid: Node<'float'>) {
  const history = passes.buffer(1, 1)
  const value = passes.write(vec3(adapt(image, texture(history.texture).r, elapsed, valid)), passes.buffer(1, 1))
  passes.pass(value, history)
  return value.r
}
