import { RendererSwitch, type RenderApi } from 'slop3.js/render/backend'
import { recipe, runtime, type Entry } from './catalog.js'
import { hasRendererChoice } from './metadata.js'
import { modeControl } from './mode.js'

type Start = (signal: AbortSignal, backend: RenderApi | undefined, fail: (reason: unknown) => void,
  restore?: () => void) => Promise<void>

/** Share the renderer preference across dual previews. WebGL views can restart after context loss. */
export function session(entry: Entry, start: Start, error: (reason: unknown) => void) {
  const lifetime = new AbortController()
  const { signal } = lifetime
  const kind = runtime(entry)
  if (kind !== 'WebGPU' && kind !== 'WebGL 2') {
    function fail(reason: unknown) {
      if (signal.aborted) return
      lifetime.abort()
      error(reason)
    }
    start(signal, undefined, fail).catch(fail)
    return () => lifetime.abort()
  }

  const renderer = new RendererSwitch({
    async webgpu(signal, fallback) {
      if (!navigator.gpu) throw new Error('WebGPU unavailable.')
      await start(signal, 'webgpu', reason => fallback(reason).catch(failed))
      if (!signal.aborted) control?.report('webgpu')
    },
    async webgl2(signal) {
      control?.report('loading')
      await start(signal, 'webgl2', failed, () => renderer.select('fallback').catch(failed))
      if (!signal.aborted) control?.report('webgl2')
    },
  })
  const module = recipe(entry)
  const equivalent = kind === 'WebGPU' && !module.exports.some(name => name.endsWith('Wgsl'))
  const control = hasRendererChoice(module)
    ? modeControl(signal, mode => renderer.select(mode).catch(failed), equivalent)
    : undefined
  function failed(reason: unknown) {
    if (signal.aborted) return
    renderer.dispose()
    error(reason)
    control?.report('static')
  }
  renderer.select(control?.mode ?? 'fallback').catch(failed)
  return () => {
    lifetime.abort()
    renderer.dispose()
  }
}
