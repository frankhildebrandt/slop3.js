import { REVISION } from 'three/webgpu'
import type { Camera, Scene, WebGPURenderer } from 'three/webgpu'

export interface NativePass {
  encoder: GPURenderPassEncoder
  colorFormat: GPUTextureFormat
  depthFormat: GPUTextureFormat
  sampleCount: number
}

export type NativeDraw = (pass: NativePass, camera: Camera) => { calls: number, triangles: number } | void
type Context = { camera: Camera }

interface Backend {
  beginRender(context: Context): void
  get(context: Context): { currentPass: GPURenderPassEncoder | null }
  utils: {
    getCurrentColorFormat(context: Context): GPUTextureFormat
    getCurrentDepthStencilFormat(context: Context): GPUTextureFormat | undefined
    getSampleCountRenderContext(context: Context): number
  }
}

/**
 * Three r183 opens and clears the pass and resets all binding caches in beginRender.
 * Draw directly while those caches are empty, even if Three's own opaque list is empty.
 * Render contexts are shared across scenes, so scope the camera to the current render call.
 */
export function installNativePass(renderer: WebGPURenderer, world: Scene, draw: NativeDraw) {
  if (REVISION !== '183') throw new Error('The native render pass requires Three.js r183.')
  const backend = renderer.backend as unknown as Backend
  const { beginRender, utils } = backend
  const { render } = renderer
  let active: Camera | undefined
  renderer.render = (scene, camera) => {
    const previous = active
    active = scene === world ? camera : undefined
    try {
      render.call(renderer, scene, camera)
    } finally {
      active = previous
    }
  }
  backend.beginRender = context => {
    beginRender.call(backend, context)
    if (!active || context.camera !== active || !renderer.opaque || !world.visible || world.overrideMaterial) return
    const encoder = backend.get(context).currentPass
    const depthFormat = utils.getCurrentDepthStencilFormat(context)
    if (!encoder || !depthFormat) throw new Error('Expected an active render pass with a depth attachment.')
    const colorFormat = utils.getCurrentColorFormat(context)
    const sampleCount = utils.getSampleCountRenderContext(context)
    const stats = draw({ encoder, colorFormat, depthFormat, sampleCount }, active)
    if (stats) {
      renderer.info.render.drawCalls += stats.calls
      renderer.info.render.triangles += stats.triangles
    }
  }
  return () => {
    renderer.render = render
    backend.beginRender = beginRender
  }
}
