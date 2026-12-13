import { landscape, type Frame } from '../../../demo/gpu/effects/render.js'
import { initial, scenes } from '../../../demo/gpu/effects/scenes.js'
import { motion } from './motion.js'

/** Start compilation just before a chapter enters the viewport. Frames are scheduled only while visible. */
export function landscapes(device: GPUDevice, signal: AbortSignal, playing: () => boolean) {
  const gallery = document.getElementById('scenes')!
  gallery.dataset.journey = ''
  signal.addEventListener('abort', () => { delete gallery.dataset.journey })
  let revision = 0
  const invalidate = () => { revision++ }
  window.addEventListener('scroll', invalidate, { signal, passive: true })
  window.addEventListener('resize', invalidate, { signal })

  const requests = new Set<() => void>()
  const mounted = new Set<HTMLCanvasElement>()
  const releases = new Map<HTMLCanvasElement, () => void>()
  const observer = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!(target instanceof HTMLCanvasElement)) continue
      if (!isIntersecting) releases.get(target)?.()
      else if (!mounted.has(target)) {
        mounted.add(target)
        mount(target).catch(() => { delete target.dataset.ready })
      }
    }
  }, { rootMargin: '256px 0px' })
  for (const canvas of document.querySelectorAll('canvas[data-landscape]')) observer.observe(canvas)
  signal.addEventListener('abort', () => observer.disconnect())

  async function mount(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('webgpu')
    if (!context) return
    const scene = scenes[canvas.dataset.landscape!]
    const view = await landscape(device, context, scene, signal)
    if (signal.aborted) return view.dispose()
    signal.addEventListener('abort', view.dispose)
    releases.set(canvas, () => {
      view.release()
      delete canvas.dataset.ready
    })
    const frame: Frame = { time: scene.start, travel: .5, look: [0, 0], values: initial(scene) }
    const target = [0, 0]
    const chapter = canvas.closest<HTMLElement>('[data-chapter]')!
    const track = chapter.parentElement!
    const dial = chapter.querySelector('input')!
    const output = chapter.querySelector('output')!
    const follow = chapter.querySelector<HTMLButtonElement>('[data-follow]')
    const index = Number(dial.dataset.dial)
    let progress = .5, manual = false, measured = -1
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
      frame.time = time + scene.start
      return frame
    }, signal)
    requests.add(request)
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
    tune(dial.valueAsNumber)

    canvas.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !playing()) return
      target[0] = event.offsetX / canvas.clientWidth * 2 - 1
      target[1] = 1 - event.offsetY / canvas.clientHeight * 2
    }, { signal })
    canvas.addEventListener('pointerleave', () => target.fill(0), { signal })
  }

  return () => requests.forEach(request => request())
}

/** Pinned scenes follow the sticky span. Other views travel once across the viewport. */
function scrollProgress(track: HTMLElement, chapter: HTMLElement) {
  const { top, height } = track.getBoundingClientRect()
  const distance = height - chapter.offsetHeight
  const phase = distance > 1 ? -top / distance : (innerHeight - top) / (innerHeight + height)
  return Math.min(1, Math.max(0, phase))
}
