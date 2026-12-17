import { bakeMaterial } from 'slop3.js/materials'
import { materialChain } from 'slop3.js/materials/modifiers'
import { action, field } from './fields.js'
import { recipes, type Recipe } from './recipes.js'
import { sphere } from '../sphere.js'
import './gallery.css'

function swatch({ source, modifiers }: Recipe) {
  const width = 128
  const sample = materialChain(source, modifiers, { resolution: width })
  const maps = bakeMaterial(sample, { width, maps: ['color', 'normal', 'orm', 'emissive'] })
  return sphere(maps, 0, 192)
}

/** Render swatches on demand and stop as soon as the dialog closes or the demo unmounts. */
export function recipePicker(load: (recipe: Recipe) => void) {
  const picker = document.createElement('div')
  picker.className = 'recipe-picker'
  const choose = document.createElement('select')
  choose.setAttribute('aria-label', 'Recipe')
  const choices = Object.entries(recipes)
  for (const [name] of choices) choose.add(new Option(name))
  choose.onchange = () => load(structuredClone(choices[choose.selectedIndex][1]))

  const dialog = document.createElement('dialog')
  dialog.className = 'recipe-gallery'
  dialog.setAttribute('aria-label', 'Recipe gallery')
  const title = document.createElement('h2')
  title.append('Recipe gallery', action('Close gallery', 'close', () => dialog.close()))
  const grid = document.createElement('div')
  dialog.append(title, grid)
  const items = choices.filter(([, recipe]) => recipe.modifiers.length).map(([name, recipe]) => {
    const item = document.createElement('button')
    item.textContent = name
    item.onclick = () => {
      choose.value = name
      load(structuredClone(recipe))
      dialog.close()
    }
    grid.append(item)
    return { item, name, recipe }
  })
  let next = 0
  function draw() {
    if (!dialog.open || !dialog.isConnected || next >= items.length) return
    const { item, recipe } = items[next++]
    item.prepend(swatch(recipe))
    requestAnimationFrame(draw)
  }
  const browse = action('Browse recipes', 'swatches', () => {
    for (const { name, item } of items) item.setAttribute('aria-pressed', String(choose.value === name))
    dialog.showModal()
    requestAnimationFrame(draw)
  })
  browse.append(String(items.length))
  picker.append(field('Recipe', choose), browse, dialog)
  return picker
}
