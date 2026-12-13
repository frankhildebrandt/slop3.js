import { studio, type Studio, type Pose } from './studio.js'
import type { Mesh } from './mesh.js'
import { cardMotion, motion } from './motion.js'
import { orbit } from './orbit.js'
import { landscapes } from './landscapes.js'

type Built = { id: string, mesh: Mesh, atlas?: Uint8Array<ArrayBuffer>, pose?: Pose }

/** Leave the server-rendered views usable until the first frame and after device loss. */
async function start(signal: AbortSignal, dispose: () => void) {
  const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'low-power' })
  if (!adapter || signal.aborted) return
  const device = await adapter.requestDevice()
  if (signal.aborted) return device.destroy()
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
  const preferences = matchMedia('(prefers-reduced-motion: reduce)')
  const toggles = document.querySelectorAll<HTMLButtonElement>('[data-motion]')
  let playing = !preferences.matches
  const refresh = landscapes(device, signal, () => playing)
  function play(value: boolean) {
    playing = value
    for (const toggle of toggles) {
      const what = toggle.closest('[data-chapter]') ? 'all scenes' : 'animation'
      toggle.setAttribute('aria-label', (value ? 'Pause ' : 'Play ') + what)
      toggle.dataset.motion = value ? 'playing' : 'paused'
    }
    if (playing) {
      views.forEach(view => view.request())
      refresh()
    }
  }
  play(playing)
  for (const toggle of toggles) toggle.addEventListener('click', () => play(!playing), { signal })
  preferences.addEventListener('change', () => play(!preferences.matches), { signal })

  let mount: Studio
  const canvases = document.querySelectorAll<HTMLCanvasElement>('canvas[data-model]')
  worker.onmessage = ({ data }: MessageEvent<Built>) => {
    if (signal.aborted) return
    const { id, mesh, atlas, pose } = data
    try {
      if (atlas) mount = studio(device, atlas)
      const canvas = document.querySelector<HTMLCanvasElement>('canvas[data-model="' + id + '"]')!
      const view = mount(canvas, mesh)
      const step = pose ? cardMotion(canvas, pose) : orbit(canvas, signal, () => request())
      const request = motion(canvas, view.draw, () => playing, step, signal)
      views.push({ request, dispose: view.dispose })
      if (views.length === canvases.length) worker.terminate()
    } catch {
      dispose()
    }
  }
  worker.postMessage('cube')
  for (const canvas of canvases) {
    if (canvas.dataset.model !== 'cube') worker.postMessage(canvas.dataset.model)
  }
}

function show() {
  const controller = new AbortController()
  const dispose = () => controller.abort()
  window.addEventListener('pagehide', dispose, { once: true, signal: controller.signal })
  start(controller.signal, dispose).catch(dispose)
}
show()
window.addEventListener('pageshow', event => { if (event.persisted) show() })
