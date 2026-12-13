import type { MaterialModifier, TextureSource } from 'slop3.js/materials/modifiers'
import { icon } from '../../icons.js'
import { action, select } from './fields.js'
import { recipePicker } from './gallery.js'
import { parameters } from './parameters.js'
import { sourceFields } from './patterns.js'
import { channels } from './routing.js'
import { modifier, names, sources } from './nodes.js'
import type { Recipe } from './recipes.js'

const symbols = {
  noise: 'levels', cells: 'cells', wave: 'wave', warp: 'warp', mapping: 'boxes',
  levels: 'controls', mix: 'layers', ramp: 'ramp', surface: 'probe',
  grain: 'cells', scatter: 'swatches', cracks: 'cells', scratches: 'levels', route: 'nodes',
  gradient: 'ramp', constant: 'boxes', bricks: 'steps', checker: 'swatches',
  colorAdjust: 'controls', terrace: 'steps', bevel: 'loft', curvature: 'wave',
  slopeBlur: 'warp', directionalBlur: 'ranges', mirror: 'views', polar: 'probe',
} as const

/** Keep the source fixed and edit the same ordered data that drives the sampler. */
export function stack(root: HTMLElement, initial: Recipe, update: (recipe: Recipe) => void) {
  let recipe = initial
  let open: TextureSource | MaterialModifier | undefined = recipe.source
  const list = document.createElement('div')
  list.className = 'modifier-list'
  const changed = () => update(recipe)
  const choose = recipePicker(next => {
    recipe = next
    open = recipe.source
    render()
    list.scrollTop = 0
    changed()
  })
  const add = select('Add modifier', names, type => {
    open = modifier(type)
    recipe.modifiers.push(open)
    add.value = ''
    render()
    list.lastElementChild?.scrollIntoView({ block: 'nearest' })
    changed()
  })
  add.add(new Option('+  Add modifier', '', true, true), 0)
  add.options[0].disabled = true
  add.className = 'add-modifier'
  root.append(choose, list, add)

  function render() {
    const { source, modifiers } = recipe
    list.replaceChildren()
    const input = row(source, sources[source.type])
    const tag = document.createElement('small')
    tag.textContent = 'Source'
    input.header.append(tag)
    if (open === source) sourceFields(input.panel, source, next => {
      recipe.source = open = next
      render()
      changed()
    }, changed)

    modifiers.forEach((node, i) => {
      const name = names[node.type]
      const { header, panel, caption } = row(node, name)
      const describe = () => {
        const target = 'channel' in node && node.channel ? channels[node.channel] : ''
        caption.textContent = [target, node.mask && 'Masked'].filter(Boolean).join(' · ')
      }
      describe()
      panel.onchange = describe
      const move = (delta: number) => {
        modifiers.splice(i, 1)
        modifiers.splice(i + delta, 0, node)
        render()
        list.children[1 + i + delta].querySelector('button')!.focus()
        changed()
      }
      const enabled = node.enabled !== false
      header.append(
        action((enabled ? 'Disable ' : 'Enable ') + name, enabled ? 'eye' : 'hidden', () => {
          node.enabled = !enabled
          render()
          changed()
        }),
        action('Move ' + name + ' up', 'up', () => move(-1), i === 0),
        action('Move ' + name + ' down', 'down', () => move(1), i === modifiers.length - 1),
        action('Remove ' + name, 'close', () => {
          modifiers.splice(i, 1)
          if (open === node) open = undefined
          render()
          changed()
        }),
      )
      if (open === node) parameters(panel, node, changed)
    })
  }

  function row(node: TextureSource | MaterialModifier, title: string) {
    const item = document.createElement('div')
    const header = document.createElement('div')
    const panel = document.createElement('div')
    const button = document.createElement('button')
    item.className = 'modifier'
    item.dataset.kind = node.type
    item.classList.toggle('bypassed', 'enabled' in node && node.enabled === false)
    button.className = 'node-title'
    button.setAttribute('aria-expanded', String(node === open))
    button.setAttribute('aria-label', title)
    button.innerHTML = icon('down') + icon(symbols[node.type])
    const label = document.createElement('span')
    const caption = document.createElement('span')
    label.append(title, caption)
    button.append(label)
    button.onclick = () => {
      open = open === node ? undefined : node
      const index = [...list.children].indexOf(item)
      render()
      list.children[index].querySelector('button')!.focus({ preventScroll: true })
      list.children[index].scrollIntoView({ block: 'nearest' })
    }
    header.append(button)
    item.append(header)
    if (node === open) {
      panel.className = 'parameters'
      panel.oninput = event => { if (event.target instanceof HTMLInputElement) changed() }
      item.append(panel)
    }
    list.append(item)
    return { header, panel, caption }
  }
  render()
}
