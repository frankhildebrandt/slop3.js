import { composition, playback } from '../gpu/effects/playback.js'
import { scenes } from '../gpu/effects/scenes.js'
import { glView } from './render.js'
import { GlStage } from './stage.js'
import { shaders } from './shaders.js'

async function program(id: string) {
  const scene = scenes[id]
  if (scene.language === 'glsl') {
    const { default: screen } = await scene.load()
    const fields = screen.volume && await import('./volume.js')
    return { source: undefined, build: (gl: WebGL2RenderingContext) => glView(gl, screen, fields) }
  }
  const [source, { default: recipe }] = await Promise.all([shaders(id), scene.load()])
  async function build(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement, signal?: AbortSignal) {
    const stage = new GlStage(gl, source)
    try {
      const resize = await composition(recipe)(stage)
      signal?.throwIfAborted()
      return playback(canvas, scene, {
        begin() {}, end() {},
        prepare: stage.prepare,
        submit: (values, render) => stage.submit(values, render),
        release: () => stage.release(),
        dispose: () => stage.dispose(),
      }, resize)
    } catch (error) {
      stage.dispose()
      throw error
    }
  }
  return { source, build }
}

/** Finish loading before reserving a context. The same canvas can host both shader families. */
export async function loadGlLandscape(id: string) {
  const { build, source } = await program(id)
  return async (canvas: HTMLCanvasElement, signal?: AbortSignal) => {
    signal?.throwIfAborted()
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: true })
    if (!gl) throw new Error('WebGL 2 unavailable. Enable graphics acceleration to run this example.')
    const view = await build(gl, canvas, signal)
    return {
      ...view, source,
      destroy() {
        view.dispose()
        if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext()
      },
    }
  }
}
