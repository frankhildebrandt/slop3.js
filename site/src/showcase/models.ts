import { awaitingRestore, recover } from '../../../demo/gl/recover.js'
import type { Studio, Pose } from './studio.js'
import type { Mesh } from './mesh.js'
import { fresh, GlCanvases, nearbyCanvases } from './canvases.js'
import { cardMotion, motion } from './motion.js'
import { orbit, type Rotation } from './orbit.js'

type Built = { id: string, mesh: Mesh, atlas?: Uint8Array<ArrayBuffer>, pose?: Pose }

export async function models(device: GPUDevice | undefined, signal: AbortSignal, playing: () => boolean,
  failure: (error: unknown) => void, rotation: Rotation) {
  const pool = device ? undefined : new GlCanvases(signal, 'model')
  const build = device
    ? (await import('./studio.js')).studio.bind(null, device)
    : await (await import('./gl-studio.js')).glStudio()
  if (signal.aborted) return
  const sessions = new Map<HTMLElement, AbortController>()
  const cards = new Map<Element, () => void>()
  const redraw = new Set<() => void>()
  const worker = new Worker(new URL('./build.worker.ts', import.meta.url), { type: 'module' })
  const nearby = nearbyCanvases(host => cards.get(host)?.(), host => sessions.get(host)?.abort())
  signal.addEventListener('abort', () => {
    worker.terminate()
    nearby.disconnect()
    for (const session of sessions.values()) session.abort()
  })
  worker.addEventListener('error', failure, { signal })

  type View = { request(): void, dispose(): void }
  function surface(initial: HTMLCanvasElement, open: (canvas: HTMLCanvasElement, signal: AbortSignal) =>
    View | Promise<View | undefined>, lazy = false) {
    const host = initial.parentElement!
    async function start() {
      if (signal.aborted) return
      sessions.get(host)?.abort()
      const session = new AbortController()
      sessions.set(host, session)
      const slot = host.querySelector('canvas')!
      const canvas = lazy && pool ? pool.take(slot) : fresh(slot)
      canvas.dataset.backend = device ? 'webgpu' : 'webgl2'
      if (!device) recover(canvas, session.signal, start)
      try {
        const view = await open(canvas, session.signal)
        if (!view) return
        const dispose = () => {
          redraw.delete(view.request)
          view.dispose()
          if (lazy) pool?.release(canvas)
        }
        if (session.signal.aborted) return dispose()
        redraw.add(view.request)
        session.signal.addEventListener('abort', dispose)
      } catch (error) {
        if (!session.signal.aborted && !awaitingRestore(canvas)) failure(error)
      }
    }
    if (lazy) {
      cards.set(host, start)
      nearby.observe(host)
    } else void start()
  }

  const background = document.querySelector<HTMLCanvasElement>('canvas[data-backdrop]')
  if (background) surface(background, async (canvas, session) => {
    const { animateBackdrop } = await import('./backdrop.js')
    return animateBackdrop(device, canvas, playing, session, failure)
  })

  let mount: Studio
  const canvases = document.querySelectorAll<HTMLCanvasElement>('canvas[data-model]')
  let remaining = canvases.length
  worker.onmessage = ({ data }: MessageEvent<Built>) => {
    if (signal.aborted) return
    const { id, mesh, atlas, pose } = data
    try {
      if (atlas) mount = build(atlas)
      const initial = document.querySelector<HTMLCanvasElement>('canvas[data-model="' + id + '"]')!
      surface(initial, (canvas, session) => {
        const view = mount(canvas, mesh)
        const step = pose ? cardMotion(canvas, pose) : orbit(canvas, session, () => request(), rotation)
        const request = motion(canvas, view.draw, playing, step, session, failure)
        return { request, dispose: view.dispose }
      }, !device && !!pose)
    } catch (error) {
      failure(error)
    } finally {
      if (--remaining === 0) worker.terminate()
    }
  }
  worker.postMessage('cube')
  for (const canvas of canvases) {
    if (canvas.dataset.model !== 'cube') worker.postMessage(canvas.dataset.model)
  }
  return () => redraw.forEach(request => request())
}
