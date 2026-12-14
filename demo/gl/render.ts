import type { Frame } from '../gpu/effects/render.js'
import type { ScreenProgram, GlslScene } from '../gpu/effects/scenes.js'
import { pass, target } from './pass.js'

async function compose(gl: WebGL2RenderingContext, { fragment, post, historySeconds, volume }: ScreenProgram,
  signal?: AbortSignal) {
  const fields = volume && await import('./volume.js')
  signal?.throwIfAborted()
  let releaseField: (() => void) | undefined
  const base = pass(gl, fragment)
  let finish: ReturnType<typeof pass> | undefined
  let color: ReturnType<typeof target> | undefined
  let previous: ReturnType<typeof target> | undefined
  try {
    if (fields && volume) releaseField = fields.bindVolume(gl, fields.volumeData(volume))
    if (post) finish = pass(gl, post)
  } catch (error) {
    releaseField?.()
    base.dispose()
    throw error
  }

  function release() {
    color?.dispose()
    color = undefined
    previous?.dispose()
    previous = undefined
  }

  /** Sample a fixed time interval even after a seek, pause, resize or context restore. */
  function history(frame: Frame, seconds: number) {
    gl.activeTexture(gl.TEXTURE1)
    try {
      previous ??= target(gl, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.bindTexture(gl.TEXTURE_2D, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, previous.buffer)
      base.draw(frame, frame.time - seconds)
      gl.bindTexture(gl.TEXTURE_2D, previous.texture)
    } finally {
      gl.activeTexture(gl.TEXTURE0)
    }
  }

  function draw(frame: Frame) {
    const width = gl.drawingBufferWidth, height = gl.drawingBufferHeight
    gl.viewport(0, 0, width, height)
    if (!finish) return base.draw(frame)
    if (!color || color.width !== width || color.height !== height) {
      release()
      color = target(gl, width, height)
    }
    gl.bindTexture(gl.TEXTURE_2D, null)
    if (historySeconds) history(frame, historySeconds)
    gl.bindFramebuffer(gl.FRAMEBUFFER, color.buffer)
    base.draw(frame)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.bindTexture(gl.TEXTURE_2D, color.texture)
    finish.draw(frame)
  }

  function dispose() {
    release()
    gl.useProgram(null)
    base.dispose()
    finish?.dispose()
    releaseField?.()
  }
  return { draw, dispose, release }
}

/** Own the programs for a single canvas session. The host remounts it on context restore. */
export async function glView(canvas: HTMLCanvasElement, scene: GlslScene, signal?: AbortSignal) {
  const { default: program } = await scene.load()
  signal?.throwIfAborted()
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false })
  if (!gl) throw new Error('WebGL 2 unavailable. Enable graphics acceleration to run this example.')
  const view = await compose(gl, program, signal)
  return {
    ...view,
    destroy() {
      view.dispose()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
