import { composition, playback } from '../gpu/effects/playback.js'
import { scenes } from '../gpu/effects/scenes.js'
import { glView } from './render.js'
import { GlStage } from './stage.js'
import { shaders } from './shaders.js'

/** Use the original GLSL where available and load translated stages for WGSL compositions. */
export async function glLandscape(canvas: HTMLCanvasElement, id: string, signal?: AbortSignal) {
  const scene = scenes[id]
  if (scene.language === 'glsl') {
    const view = await glView(canvas, scene, signal)
    return { ...view, source: undefined }
  }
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
      ...view, source: pairs,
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
