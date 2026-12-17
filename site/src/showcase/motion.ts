import { awaitingRestore } from '../../../demo/gl/recover.js'
import { Spring } from 'slop3.js/animation/spring'
import type { Pose } from './studio.js'

/** A card can receive focus from the keyboard while its model is still being prepared. */
export function cardMotion(canvas: HTMLCanvasElement, pose: Pose) {
  const card = canvas.closest('a')!
  const hover = new Spring()
  return (time: number, dt: number, staticPose: boolean): Pose => {
    const active = card.matches(':hover, :focus-visible')
    const t = staticPose ? hover.snap(0) : hover.step(Number(active), dt, 1.25)
    return {
      yaw: pose.yaw + .19 * Math.sin(.77 * time) + 1.1 * t,
      pitch: pose.pitch + .046 * Math.sin(1.17 * time) + .11 * t,
      spacing: pose.spacing * (1 + .09 * Math.sin(1.72 * time) + .22 * t),
      lift: .023 * Math.sin(time * 1.51) + .04 * t,
      height: pose.height * (1 - .035 * t),
    }
  }
}

/** Schedule frames only for visible views. A still view redraws on input and resize. */
export function motion<T>(canvas: HTMLCanvasElement, draw: (pose: T) => void, playing: () => boolean,
  step: (time: number, dt: number, still: boolean) => T, signal: AbortSignal, fail: (error: unknown) => void) {
  const hero = canvas.dataset.model === 'cube'
  const wide = canvas.dataset.landscape || canvas.dataset.backdrop
  const interval = wide ? 30 : hero ? 15 : 40
  const limit = wide ? 1600 : hero ? 1080 : 410
  let visible = false, dirty = true, next = 0, last = 0, elapsed = 0
  function schedule() {
    if (!next && visible && !document.hidden && !signal.aborted) next = requestAnimationFrame(tick)
  }
  function request() {
    dirty = true
    schedule()
  }
  function tick(now: number) {
    next = 0
    if (!visible || document.hidden || signal.aborted || canvas.hasAttribute('data-context-lost')) return
    const run = playing()
    if (!run && !dirty) {
      last = 0
      return
    }
    if (run && last && now - last < (dirty ? 15 : interval)) return schedule()
    const dt = last && run ? Math.min((now - last) / 1000, .08) : 0
    last = run ? now : 0
    elapsed += dt
    try {
      draw(step(elapsed, dt, !run))
    } catch (error) {
      if (!awaitingRestore(canvas)) fail(error)
      return
    }
    if (!canvas.hasAttribute('data-ready')) canvas.dataset.ready = ''
    dirty = false
    if (run) schedule()
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    last = 0
    request()
  })
  observer.observe(canvas)
  const resize = new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, 2, limit / Math.max(canvas.clientWidth, canvas.clientHeight, 1))
    const width = Math.max(1, Math.round(canvas.clientWidth * scale))
    const height = Math.max(1, Math.round(canvas.clientHeight * scale))
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    request()
  })
  resize.observe(canvas)
  document.addEventListener('visibilitychange', () => { last = 0; request() }, { signal })
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(next)
    observer.disconnect()
    resize.disconnect()
    delete canvas.dataset.ready
  })
  return request
}
