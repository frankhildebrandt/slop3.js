import type { MaterialModifier } from 'slop3.js/materials/modifiers'
import { hexColor, tint } from 'slop3.js/materials/patterns'
import { action, field, slider } from './fields.js'

type Ramp = Extract<MaterialModifier, { type: 'ramp' }>

function percent(at: number) {
  return Math.round(at * 100)
}

/** Find the widest gap on the editor's one-percent grid, including the ends. */
export function insertion(stops: Ramp['stops']) {
  let widest = 1, index = 0, position = 0
  for (let i = 0; i <= stops.length; i++) {
    const low = i === 0 ? -1 : percent(stops[i - 1].at)
    const high = i === stops.length ? 101 : percent(stops[i].at)
    if (high - low <= widest) continue
    widest = high - low
    index = i
    position = Math.round((low + high) / 2)
  }
  if (widest === 1) return
  const a = stops[index - 1] ?? stops[0], b = stops[index] ?? a
  const at = position / 100
  const [r, g, blue] = tint(a.color, b.color, a === b ? 0 : (at - a.at) / (b.at - a.at))
  return { index, stop: { at, color: [Math.round(r), Math.round(g), Math.round(blue)] as const } }
}

function hex(color: readonly number[]) {
  return '#' + color.map(c => Math.round(c).toString(16).padStart(2, '0')).join('')
}

/** Move a stop only between its neighbors. A new stop subdivides the widest interval. */
export function rampEditor(panel: HTMLElement, node: Ramp, changed: () => void) {
  const stops = [...node.stops]
  node.stops = stops
  function edit(index: number) {
    const current = stops[index]
    const bar = document.createElement('div')
    bar.className = 'ramp-strip'
    const row = document.createElement('div')
    row.className = 'stop-picker'
    stops.forEach(({ color }, i) => {
      const button = document.createElement('button')
      button.setAttribute('aria-label', 'Stop ' + (i + 1))
      button.setAttribute('aria-pressed', String(i === index))
      button.style.background = hex(color)
      button.onclick = () => edit(i)
      row.append(button)
    })
    const picker = document.createElement('input')
    picker.type = 'color'
    picker.value = hex(current.color)
    picker.oninput = () => {
      current.color = hexColor(picker.value)
      row.querySelectorAll('button')[index].style.background = picker.value
      update()
    }
    const left = stops[index - 1], right = stops[index + 1]
    const position = slider('Position (%)', percent(current.at), value => {
      current.at = value / 100
      update()
    }, left ? percent(left.at) + 1 : 0, right ? percent(right.at) - 1 : 100, 1)
    const add = action('Add color stop', 'plus', () => {
      const next = insertion(stops)
      if (!next) return
      stops.splice(next.index, 0, next.stop)
      edit(next.index)
      changed()
    })
    function update() {
      bar.style.background = 'linear-gradient(to right,' + stops.map(s => hex(s.color) + ' ' + percent(s.at) + '%') + ')'
      add.disabled = !insertion(stops)
    }
    update()
    const remove = action('Remove color stop', 'minus', () => {
      stops.splice(index, 1)
      edit(Math.max(0, index - 1))
      changed()
    }, stops.length === 2)
    const tools = document.createElement('div')
    tools.className = 'stop-tools'
    tools.append(field('Color', picker), remove, add)
    panel.replaceChildren(bar, row, position, tools)
  }
  edit(0)
}
