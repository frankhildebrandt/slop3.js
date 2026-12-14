import { studio, type Studio, type Pose } from './studio.js'
import type { Mesh } from './mesh.js'
import { cardMotion, motion } from './motion.js'
import { orbit } from './orbit.js'
import { landscapes } from './landscapes.js'

type Built = { id: string, mesh: Mesh, atlas?: Uint8Array<ArrayBuffer>, pose?: Pose }

/** Leave the server-rendered views usable until the first frame and after device loss. */
async function start(signal: AbortSignal, dispose: () => void, playing: () => boolean) {
  const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'low-power' })
  if (!adapter || signal.aborted) return
  const device = await adapter.requestDevice()
  if (signal.aborted) {
    device.destroy()
    return
  }
  const views: { dispose(): void, request(): void }[] = []
  signal.addEventListener('abort', () => {
    for (const view of views) view.dispose()
    device.destroy()
  })
  device.lost.then(dispose)
  device.addEventListener('uncapturederror', dispose, { signal })

  const worker = new Worker(new URL('./build.worker.ts', import.meta.url), { type: 'module' })
  signal.addEventListener('abort', () => worker.terminate())
  worker.addEventListener('error', dispose, { signal })

  const refresh = landscapes(device, signal, playing)
  const background = document.querySelector<HTMLCanvasElement>('canvas[data-backdrop]')
  if (background) {
    import('./backdrop.js').then(async ({ animateBackdrop }) => {
      const view = await animateBackdrop(device, background, playing, signal)
      if (view) views.push(view)
    }).catch(() => { if (!signal.aborted) delete background.dataset.ready })
  }

  let mount: Studio
  const canvases = document.querySelectorAll<HTMLCanvasElement>('canvas[data-model]')
  let remaining = canvases.length
  worker.onmessage = ({ data }: MessageEvent<Built>) => {
    if (signal.aborted) return
    const { id, mesh, atlas, pose } = data
    try {
      if (atlas) mount = studio(device, atlas)
      const canvas = document.querySelector<HTMLCanvasElement>('canvas[data-model="' + id + '"]')!
      const view = mount(canvas, mesh)
      const step = pose ? cardMotion(canvas, pose) : orbit(canvas, signal, () => request())
      const request = motion(canvas, view.draw, playing, step, signal)
      views.push({ request, dispose: view.dispose })
      if (--remaining === 0) worker.terminate()
    } catch {
      dispose()
    }
  }
  worker.postMessage('cube')
  for (const canvas of canvases) {
    if (canvas.dataset.model !== 'cube') worker.postMessage(canvas.dataset.model)
  }
  return () => {
    if (signal.aborted) return
    views.forEach(view => view.request())
    refresh()
  }
}

function show() {
  const page = new AbortController()
  const { signal } = page
  const gpu = new AbortController()
  const dispose = () => gpu.abort()
  signal.addEventListener('abort', dispose)
  window.addEventListener('pagehide', () => page.abort(), { once: true, signal })
  const preferences = matchMedia('(prefers-reduced-motion: reduce)')
  const toggles = document.querySelectorAll<HTMLButtonElement>('[data-motion]')
  let playing = !preferences.matches
  const refreshGl = landscapes(undefined, signal, () => playing)
  let refreshGpu: (() => void) | undefined
  start(gpu.signal, dispose, () => playing).then(refresh => { refreshGpu = refresh }).catch(dispose)
  function play(value: boolean) {
    playing = value
    for (const toggle of toggles) {
      const what = toggle.closest('[data-chapter]') ? 'all scenes' : 'animation'
      toggle.setAttribute('aria-label', (value ? 'Pause ' : 'Play ') + what)
      toggle.dataset.motion = value ? 'playing' : 'paused'
    }
    if (playing) {
      refreshGl()
      refreshGpu?.()
    }
  }
  play(playing)
  for (const toggle of toggles) toggle.addEventListener('click', () => play(!playing), { signal })
  preferences.addEventListener('change', () => play(!preferences.matches), { signal })
}
show()
window.addEventListener('pageshow', event => { if (event.persisted) show() })
