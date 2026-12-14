import { awaitingRestore, recover } from '../../../demo/gl/recover.js'
import { landscape, type Frame } from '../../../demo/gpu/effects/render.js'
import { initial, scenes } from '../../../demo/gpu/effects/scenes.js'
import { fresh } from './models.js'
import { motion } from './motion.js'

/** Start compilation just before a chapter enters the viewport. Frames are scheduled only while visible. */
export function landscapes(device: GPUDevice | undefined, signal: AbortSignal, frames: Map<string, Frame>,
  playing: () => boolean, fail?: (error: unknown) => void) {
  let revision = 0
  const invalidate = () => { revision++ }
  window.addEventListener('scroll', invalidate, { signal, passive: true })
  window.addEventListener('resize', invalidate, { signal })

  const requests = new Set<() => void>()
  const sessions = new Map<HTMLElement, AbortController>()
  const releases = new Map<HTMLElement, () => void>()
  function activate(track: HTMLElement) {
    sessions.get(track)?.abort()
    const session = new AbortController()
    sessions.set(track, session)
    const canvas = fresh(track.querySelector('canvas')!)
    canvas.dataset.backend = device ? 'webgpu' : 'webgl2'
    if (!device) recover(canvas, session.signal, () => activate(track))
    function failed(error: unknown) {
      if (session.signal.aborted || awaitingRestore(canvas)) return
      session.abort()
      if (fail) fail(error)
      else delete track.dataset.journey
    }
    mount(canvas, session.signal, failed).catch(failed)
  }
  const observer = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!(target instanceof HTMLElement)) continue
      if (isIntersecting) {
        if (!sessions.has(target)) activate(target)
      } else if (device) {
        releases.get(target)?.()
      } else {
        sessions.get(target)?.abort()
        sessions.delete(target)
      }
    }
  }, { rootMargin: '256px 0px' })
  for (const track of document.querySelectorAll<HTMLElement>('[data-track]')) {
    track.dataset.journey = ''
    signal.addEventListener('abort', () => { delete track.dataset.journey })
    observer.observe(track)
  }
  signal.addEventListener('abort', () => {
    observer.disconnect()
    for (const session of sessions.values()) session.abort()
    sessions.clear()
  })

  async function mount(canvas: HTMLCanvasElement, signal: AbortSignal, failed: (error: unknown) => void) {
    const id = canvas.dataset.landscape!
    const scene = scenes[id]
    const view = device ? await landscape(device, gpuContext(canvas), id, signal)
      : await (await import('../../../demo/gl/landscape.js')).glLandscape(canvas, id, signal)
    const dispose = view.destroy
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
    const track = chapter.parentElement!
    if (device) releases.set(track, () => {
      view.release()
      delete canvas.dataset.ready
    })
    const dial = chapter.querySelector('input')!
    const output = chapter.querySelector('output')!
    const follow = chapter.querySelector<HTMLButtonElement>('[data-follow]')
    const index = Number(dial.dataset.dial)
    let progress = .5, manual = !!follow && !follow.hidden, measured = -1
    function tune(value: number) {
      frame.values[index] = value
      const rounded = String(Math.round(value))
      if (dial.value !== rounded) dial.value = rounded
      if (output.value !== rounded + '%') output.value = rounded + '%'
      dial.style.setProperty('--amount', output.value)
    }
    const request = motion(canvas, view.draw, playing, (time, dt, still) => {
      if (!still) {
        if (measured !== revision || !dt) {
          measured = revision
          progress = scrollProgress(track, chapter)
        }
        const gain = dt ? 1 - Math.exp(-8 * dt) : 1
        frame.travel += (progress - frame.travel) * gain
        if (follow && !manual) {
          const turns = Math.min(1, Math.max(0, (frame.travel - .17) / .66))
          const value = 100 * turns ** 2 * (3 - 2 * turns)
          if (Math.abs(value - frame.values[index]) > .01) tune(value)
        }
        for (let i = 0; i < 2; i++) frame.look[i] += (target[i] - frame.look[i]) * gain
      }
      frame.time = start + time
      return frame
    }, signal, failed)
    requests.add(request)
    signal.addEventListener('abort', () => requests.delete(request))
    dial.addEventListener('input', () => {
      manual = true
      if (follow) follow.hidden = false
      tune(dial.valueAsNumber)
      request()
    }, { signal })
    follow?.addEventListener('click', () => {
      manual = false
      follow.hidden = true
      dial.focus({ preventScroll: true })
      request()
    }, { signal })
    if (!saved) tune(dial.valueAsNumber)

    canvas.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !playing()) return
      target[0] = event.offsetX / canvas.clientWidth * 2 - 1
      target[1] = 1 - event.offsetY / canvas.clientHeight * 2
    }, { signal })
    canvas.addEventListener('pointerleave', () => target.fill(0), { signal })
  }

  return () => requests.forEach(request => request())
}

function gpuContext(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgpu')
  if (!context) throw new Error('Missing WebGPU canvas context.')
  return context
}

/** Pinned scenes follow the sticky span. Other views travel once across the viewport. */
function scrollProgress(track: HTMLElement, chapter: HTMLElement) {
  const { top, height } = track.getBoundingClientRect()
  const distance = height - chapter.offsetHeight
  const phase = distance > 1 ? -top / distance : (innerHeight - top) / (innerHeight + height)
  return Math.min(1, Math.max(0, phase))
}
