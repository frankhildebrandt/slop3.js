import { composition, playback } from '../gpu/effects/playback.js'
import type { GpuScene } from '../gpu/effects/scenes.js'
import { GlStage } from './stage.js'
import { download, shaders } from './shaders.js'

/** Open a WebGPU composition on WebGL 2 at its original size and instance counts. */
export async function glLandscape(canvas: HTMLCanvasElement, id: string, scene: GpuScene, signal?: AbortSignal) {
  const [pairs, { default: program }] = await Promise.all([shaders(id), scene.load()])
  signal?.throwIfAborted()
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: true })
  if (!gl) throw new Error('WebGL 2 unavailable.')
  const stage = new GlStage(gl, pairs)
  try {
    const resize = await composition(program)(stage)
    signal?.throwIfAborted()
    const view = playback(canvas, scene, {
      begin() {}, end() {},
      prepare: stage.prepare,
      submit: (values, render) => stage.submit(values, render),
      release: () => stage.release(),
      dispose: () => stage.dispose(),
    }, resize)
    return {
      ...view,
      download: (signal: AbortSignal) => download(id, pairs, signal),
      destroy() {
        view.dispose()
        gl.getExtension('WEBGL_lose_context')?.loseContext()
      },
    }
  } catch (error) {
    stage.dispose()
    throw error
  }
}
