import type { DemoContext } from '../context.js'

/** Keep the default framebuffer single-sampled for these demos. Explicit passes own any MSAA. */
export function context(demo: DemoContext, depth = false) {
  demo.signal.throwIfAborted()
  const gl = demo.canvas.getContext('webgl2', { depth, antialias: false, alpha: true })
  if (!gl) throw new Error('WebGL 2 unavailable.')
  demo.onDispose(() => gl.getExtension('WEBGL_lose_context')?.loseContext())
  return gl
}
