import type { DemoContext } from './context.js'
import { session } from './session.js'
import { awaitingRestore, recover } from './gl/recover.js'
import type { Entry } from './catalog.js'
import { playback } from './playback.js'
import { rangeField } from './range-field.js'

const viewport = document.getElementById('viewport')!
const controls = document.getElementById('controls')!
const stats = document.querySelector('#stats')!
const message = document.querySelector('#message')!
const numbers = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

function showStats(values: Record<string, string | number>) {
  for (const [i, [label, value]] of Object.entries(values).entries()) {
    if (!stats.children[i]) {
      const metric = document.createElement('span')
      metric.append(document.createElement('b'), document.createTextNode(''))
      stats.append(metric)
    }
    const metric = stats.children[i]
    const number = typeof value === 'number' ? numbers.format(value) : value
    if (metric.firstChild!.textContent !== number) metric.firstChild!.textContent = number
    if (metric.lastChild!.textContent !== label) metric.lastChild!.textContent = label
  }
}

/** Each demo owns a fresh canvas, a clock and the resources registered during setup. */
export function mount(entry: Entry, setExample: DemoContext['setExample']) {
  const fields = new Map<string, HTMLInputElement>()
  let elapsed = 0
  function slider(...args: Parameters<typeof rangeField>) {
    const [label] = args
    const saved = fields.get(label)
    if (saved) args[3] = saved.valueAsNumber
    const { field, input } = rangeField(...args)
    controls.append(field)
    fields.set(label, input)
    return Object.assign(() => input.valueAsNumber, {
      set(value: number) {
        input.valueAsNumber = value
        input.dispatchEvent(new Event('input', { bubbles: true }))
      },
    })
  }

  function toggle(label: string, initial: boolean) {
    const field = document.createElement('label')
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.role = 'switch'
    input.checked = fields.get(label)?.checked ?? initial
    field.append(label, input)
    controls.append(field)
    fields.set(label, input)
    return () => input.checked
  }

  function error(reason: unknown) {
    viewport.dataset.failed = ''
    message.textContent = reason instanceof Error ? reason.message : String(reason)
    controls.replaceChildren()
    stats.replaceChildren()
    viewport.replaceChildren()
  }

  return session(entry, async (signal, backend, fail, restore) => {
    const cleanup: (() => void)[] = []
    signal.addEventListener('abort', () => {
      for (const release of cleanup.splice(0).reverse()) release()
    })
    const canvas = document.createElement('canvas')
    if (backend) canvas.dataset.backend = backend
    if (restore) recover(canvas, signal, restore)
    canvas.setAttribute('aria-label', entry.title)
    viewport.replaceChildren(canvas)
    delete viewport.dataset.failed
    const { frame, request } = playback(canvas, controls, signal, error => {
      if (!awaitingRestore(canvas)) fail(error)
    })
    stats.replaceChildren()
    controls.replaceChildren()
    message.textContent = 'Loading…'

    let resized = false
    function resize() {
      resized = false
      const max = viewport.closest('[data-live-demo]') ? 1600 : Infinity
      const side = Math.max(1, canvas.clientWidth, canvas.clientHeight)
      const scale = Math.min(2, max / side, Math.max(devicePixelRatio, 840 / side))
      const width = Math.max(1, Math.round(canvas.clientWidth * scale))
      const height = Math.max(1, Math.round(canvas.clientHeight * scale))
      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height
    }

    const context: DemoContext = {
      backend, fail, canvas, controls, setExample, signal, slider, toggle, request, stats: showStats,
      frame(draw, mode) {
        frame(dt => {
          if (resized) resize()
          elapsed += dt
          draw(dt, elapsed)
        }, mode)
      },
      onDispose(release) {
        if (signal.aborted) release()
        else cleanup.push(release)
      },
    }

    const { default: setup, fullBleed } = await entry.load()
    if (signal.aborted) return
    viewport.toggleAttribute('data-metrics', !fullBleed)
    resize()
    const observer = new ResizeObserver(() => {
      resized = true
      request()
    })
    observer.observe(viewport)
    context.onDispose(() => observer.disconnect())
    try {
      await setup(context)
    } catch (error) {
      if (!awaitingRestore(canvas)) throw error
    }
    if (!signal.aborted) message.textContent = ''
  }, error)
}
