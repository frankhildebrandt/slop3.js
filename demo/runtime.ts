import type { DemoContext } from './context.js'
import { runtime, type Entry } from './catalog.js'

const viewport = document.querySelector('#viewport')!
const controls = document.querySelector('#controls')!
const stats = document.querySelector('#stats')!
const message = document.querySelector('#message')!
const numbers = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

function slider(label: string, min: number, max: number, initial: number, step = 1) {
  const field = document.createElement('label')
  const input = document.createElement('input')
  const value = document.createElement('span')
  input.type = 'range'
  input.min = String(min)
  input.max = String(max)
  input.step = String(step)
  input.value = String(initial)
  input.setAttribute('aria-label', label)
  const update = () => {
    value.textContent = input.value
    input.style.setProperty('--progress', `${100 * (input.valueAsNumber - min) / (max - min)}%`)
  }
  input.oninput = update
  update()
  field.append(label, value, input)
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
export function mount(entry: Entry) {
  const controller = new AbortController()
  const { signal } = controller
  const cleanup: (() => void)[] = []
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-label', entry.title)
  viewport.replaceChildren(canvas)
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
    message.textContent = reason instanceof Error ? reason.message : String(reason)
    controls.replaceChildren()
    stats.replaceChildren()
    viewport.replaceChildren()
  }

  function resize() {
    const scale = Math.min(devicePixelRatio, 2)
    const width = Math.max(1, Math.round(canvas.clientWidth * scale))
    const height = Math.max(1, Math.round(canvas.clientHeight * scale))
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
  }

  function frame(draw: (dt: number) => void) {
    let last = 0
    function tick(time: number) {
      if (signal.aborted) return
      const dt = last ? Math.min((time - last) / 1000, .1) : 0
      last = time
      try {
        draw(dt)
        requestAnimationFrame(tick)
      } catch (reason) {
        error(reason)
      }
    }
    requestAnimationFrame(tick)
  }

  const context: DemoContext = {
    canvas, signal, slider, toggle, frame, stats: showStats,
    onDispose(release) {
      if (signal.aborted) release()
      else cleanup.push(release)
    },
  }

  async function start() {
    if (runtime(entry) === 'WebGPU' && !navigator.gpu) {
      throw new Error('WebGPU is unavailable. Open this demo on localhost or HTTPS in a WebGPU browser, or try a Core or Voxel demo.')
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
