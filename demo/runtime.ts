import type { DemoContext } from './context.js'
import { runtime, type Entry } from './catalog.js'
import { playback } from './playback.js'
import { rangeField } from './range-field.js'

const viewport = document.getElementById('viewport')!
const controls = document.getElementById('controls')!
const stats = document.querySelector('#stats')!
const message = document.querySelector('#message')!
const numbers = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

function slider(...args: Parameters<typeof rangeField>) {
  const { field, input } = rangeField(...args)
  controls.append(field)
  return () => input.valueAsNumber
}

function toggle(label: string, initial: boolean) {
  const field = document.createElement('label')
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.role = 'switch'
  input.checked = initial
  field.append(label, input)
  controls.append(field)
  return () => input.checked
}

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
  const controller = new AbortController()
  const { signal } = controller
  const cleanup: (() => void)[] = []
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-label', entry.title)
  viewport.replaceChildren(canvas)
  delete viewport.dataset.failed
  const { frame, request } = playback(canvas, controls, signal, error)
  stats.replaceChildren()
  controls.replaceChildren()
  message.textContent = 'Loading…'

  function dispose() {
    controller.abort()
    for (const release of cleanup.splice(0).reverse()) release()
  }

  function error(reason: unknown) {
    if (signal.aborted) return
    dispose()
    viewport.dataset.failed = ''
    message.textContent = reason instanceof Error ? reason.message : String(reason)
    controls.replaceChildren()
    stats.replaceChildren()
    viewport.replaceChildren()
  }

  function resize() {
    const max = viewport.closest('[data-live-demo]') ? 1600 : Infinity
    const scale = Math.min(devicePixelRatio, 2, max / Math.max(1, canvas.clientWidth, canvas.clientHeight))
    const width = Math.max(1, Math.round(canvas.clientWidth * scale))
    const height = Math.max(1, Math.round(canvas.clientHeight * scale))
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    request()
  }

  const context: DemoContext = {
    canvas, controls, setExample, signal, slider, toggle, frame, request, stats: showStats,
    onDispose(release) {
      if (signal.aborted) release()
      else cleanup.push(release)
    },
  }

  async function start() {
    if (runtime(entry) === 'WebGPU' && !navigator.gpu) {
      throw new Error('WebGPU is unavailable. Open this demo on localhost or HTTPS in a WebGPU browser, or try Voxel Surfaces or Uniform Block on the CPU.')
    }
    const { default: setup } = await entry.load()
    if (signal.aborted) return
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(viewport)
    context.onDispose(() => observer.disconnect())
    await setup(context)
    if (!signal.aborted) message.textContent = ''
  }
  start().catch(error)
  return dispose
}
