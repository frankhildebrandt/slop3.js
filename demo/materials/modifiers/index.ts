import type { DemoContext } from '../../context.js'
import { icon } from '../../icons.js'
import type { BakedMaps } from './bake.worker.js'
import { draw, outputs, preview, width, type View } from './preview.js'
import { example, recipes, type Recipe } from './recipes.js'
import { stack } from './stack.js'
import './studio.css'
import './outputs.css'

/** Coalesce slider edits. Cancel expensive work immediately when switching recipes. */
function baker(onDispose: DemoContext['onDispose'], receive: (result: BakedMaps | string | Error) => void) {
  function start() {
    const task = new Worker(new URL('./bake.worker.ts', import.meta.url), { type: 'module' })
    task.onmessage = ({ data }: MessageEvent<BakedMaps | string>) => {
      if (task !== worker) return
      busy = undefined
      if (pending) submit(pending)
      else receive(data)
    }
    task.onerror = event => receive(new Error(event.message || 'Texture worker failed to load.'))
    task.onmessageerror = () => receive(new Error('Could not read the baked texture.'))
    return task
  }
  let worker = start()
  onDispose(() => worker.terminate())
  let busy: Recipe | undefined
  let pending: Recipe | undefined
  function submit(recipe: Recipe) {
    if (busy === recipe) {
      pending = recipe
      return
    }
    if (busy) {
      worker.terminate()
      worker = start()
    }
    busy = recipe
    pending = undefined
    worker.postMessage({ ...recipe, width })
  }
  return submit
}

export default function studio({ canvas, controls, frame, request, onDispose, setExample, stats }: DemoContext) {
  let recipe: Recipe = structuredClone(recipes['Blue agate'])
  let angle = 0, bakedAngle = 0
  let active: View = 'Sphere'
  let redraw = true
  let size = ''
  let material: ReturnType<typeof preview> | undefined
  const toolbar = document.createElement('div')
  toolbar.className = 'texture-toolbar'
  const hint = document.createElement('span')
  hint.innerHTML = icon('mouse') + 'Drag to rotate'
  const download = document.createElement('a')
  download.innerHTML = '<span>Save </span>PNG'
  download.setAttribute('aria-label', 'Save PNG')
  download.href = '#'
  download.onclick = () => {
    if (!material) return false
    download.download = active.toLowerCase() + '.png'
    download.href = material.views[active].toDataURL()
  }
  const tabs = outputs(view => {
    active = view
    canvas.classList.toggle('rotatable', active === 'Sphere')
    hint.hidden = active !== 'Sphere'
    download.hidden = active === 'Sphere' || active === 'Tiled'
    download.href = '#'
    redraw = true
  })
  const status = document.createElement('span')
  status.className = 'texture-progress'
  status.role = 'status'
  toolbar.append(hint, tabs.channels, download)
  canvas.parentElement!.append(toolbar, status, tabs.group)
  canvas.onpointerdown = event => {
    if (active !== 'Sphere') return
    canvas.setPointerCapture(event.pointerId)
    const start = event.clientX, initial = angle
    canvas.onpointermove = move => {
      if (canvas.hasPointerCapture(move.pointerId)) angle = initial + 2 * (move.clientX - start) / canvas.clientWidth
    }
  }

  let result: BakedMaps | string | Error | undefined
  const submit = baker(onDispose, data => {
    result = data
    request()
  })
  function queue(next: Recipe) {
    if (result instanceof Error) return
    recipe = next
    material = undefined
    result = undefined
    canvas.ariaBusy = 'true'
    if (status.textContent !== 'Baking…') status.textContent = 'Baking…'
    download.href = '#'
    submit(recipe)
  }
  queue(recipe)
  stack(controls, recipe, next => {
    queue(next)
    setExample(example(recipe, width))
  })
  frame(() => {
    if (result instanceof Error) throw result
    if (result !== undefined) {
      canvas.ariaBusy = 'false'
      if (typeof result === 'string') {
        status.textContent = result
        result = undefined
        return
      }
      status.textContent = ''
      material = preview(result, angle)
      result = undefined
      tabs.refresh(material.views)
      bakedAngle = angle
      redraw = true
    }
    if (!material) return
    if (bakedAngle !== angle) {
      material.rotate(angle)
      bakedAngle = angle
      redraw = true
    }
    const next = canvas.width + 'x' + canvas.height
    if (!redraw && next === size) return
    size = next
    redraw = false
    const enabled = recipe.modifiers.filter(node => node.enabled !== false).length
    stats({ Resolution: width + ' × ' + width, Active: recipe.modifiers.length ? enabled + '/' + recipe.modifiers.length : 0 })
    draw(canvas, material.views, active)
  })
}
