import { awaitingRestore, recover } from '../../../demo/gl/recover.js'
import { landscape, type Frame } from '../../../demo/gpu/effects/render.js'
import { initial, scenes } from '../../../demo/gpu/effects/scenes.js'
import { fresh, GlCanvases, nearbyCanvases } from './canvases.js'
import { motion } from './motion.js'
import { scrollProgress } from './position.js'

/** Preload nearby chapters. Keep only the frame state when a chapter leaves the preload margin. */
export function landscapes(device: GPUDevice | undefined, signal: AbortSignal, frames: Map<string, Frame>,
  playing: () => boolean, fail?: (error: unknown) => void) {
  const requests = new Set<() => void>()
  const refresh = () => requests.forEach(request => request())
  let revision = 0
  const invalidate = () => {
    revision++
    if (playing()) refresh()
  }
  window.addEventListener('scroll', invalidate, { signal, passive: true })
  window.addEventListener('resize', invalidate, { signal })

  const pool = device ? undefined : new GlCanvases(signal, 'landscape')
  const sessions = new Map<HTMLElement, AbortController>()
  function activate(track: HTMLElement) {
    sessions.get(track)?.abort()
    const session = new AbortController()
    sessions.set(track, session)
    function failed(error: unknown) {
      if (session.signal.aborted || awaitingRestore(track.querySelector('canvas')!)) return
      session.abort()
      if (fail) fail(error)
    }
    mount(track, session.signal, failed).catch(failed)
  }
  const observer = nearbyCanvases(track => {
    if (!sessions.has(track)) activate(track)
  }, track => {
    sessions.get(track)?.abort()
    sessions.delete(track)
  }, '360px 0px')
  for (const track of document.querySelectorAll<HTMLElement>('[data-track]')) observer.observe(track)
  signal.addEventListener('abort', () => {
    observer.disconnect()
    for (const session of sessions.values()) session.abort()
    sessions.clear()
  })

  async function mount(track: HTMLElement, signal: AbortSignal, failed: (error: unknown) => void) {
    const id = track.dataset.track!
    const scene = scenes[id]
    const open = device
      ? (canvas: HTMLCanvasElement) => landscape(device, gpuContext(canvas), id, signal)
      : await (await import('../../../demo/gl/landscape.js')).loadGlLandscape(id)
    signal.throwIfAborted()
    const slot = track.querySelector('canvas')!
    const canvas = pool?.take(slot) ?? fresh(slot)
    canvas.dataset.backend = device ? 'webgpu' : 'webgl2'
    if (!device) recover(canvas, signal, () => activate(track))
    const view = await open(canvas, signal)
    const dispose = () => {
      view.dispose()
      pool?.release(canvas)
    }
    if (signal.aborted) return dispose()
    signal.addEventListener('abort', dispose)
    const saved = frames.get(id)
    const frame: Frame = saved ?? { time: scene.start, travel: .5, look: [0, 0], values: initial(scene) }
    const start = frame.time
    frames.set(id, frame)
    const target = [0, 0]
    const chapter = canvas.closest<HTMLElement>('[data-chapter]')!
    const badge = chapter.querySelector<HTMLElement>('[data-scene-api]')!
    badge.textContent = device ? 'WebGPU' : 'WebGL 2'
    signal.addEventListener('abort', () => { badge.textContent = 'Still' })
    const dial = chapter.querySelector('input')!
    const output = chapter.querySelector('output')!
    const follow = chapter.querySelector<HTMLButtonElement>('[data-follow]')!
    const index = Number(dial.dataset.dial)
    let progress = .5, measured = -1
    function tune(value: number) {
      frame.values[index] = value
      const rounded = String(Math.round(value))
      if (dial.value !== rounded) dial.value = rounded
      if (output.value === rounded + '%') return
      output.value = rounded + '%'
      dial.style.setProperty('--amount', output.value)
    }
    const request = motion(canvas, view.draw, playing, (time, dt, still) => {
      if (!still) {
        if (measured !== revision || !dt) {
          measured = revision
          progress = scrollProgress(track)
        }
        const gain = dt ? 1 - Math.exp(-15 * dt) : 1
        const delta = progress - frame.travel
        frame.travel = Math.abs(delta) < .001 ? progress : frame.travel + delta * gain
        if (follow.disabled && frame.values[index] !== 100 * frame.travel) tune(100 * frame.travel)
        for (let i = 0; i < 2; i++) frame.look[i] += (target[i] - frame.look[i]) * gain
      }
      frame.time = start + time
      return frame
    }, signal, failed)
    requests.add(request)
    signal.addEventListener('abort', () => requests.delete(request))
    dial.addEventListener('input', () => {
      follow.disabled = false
      tune(dial.valueAsNumber)
      request()
    }, { signal })
    follow.addEventListener('click', () => {
      follow.disabled = true
      if (!playing()) tune(scene.dials[index].value)
      dial.focus({ preventScroll: true })
      request()
    }, { signal })
    tune(saved ? saved.values[index] : dial.valueAsNumber)

    canvas.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !playing()) return
      target[0] = event.offsetX / canvas.clientWidth * 2 - 1
      target[1] = 1 - event.offsetY / canvas.clientHeight * 2
    }, { signal })
    canvas.addEventListener('pointerleave', () => target.fill(0), { signal })
  }

  return refresh
}

function gpuContext(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgpu')
  if (!context) throw new Error('Missing WebGPU canvas context.')
  return context
}
