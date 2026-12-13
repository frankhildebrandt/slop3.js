import { demos } from '../../demo/catalog.js'
import { mount } from '../../demo/runtime.js'
import { stageTools } from '../../demo/stage.js'

const stage = document.getElementById('stage')!
const entry = demos.find(item => item.id === stage.dataset.scene)!
const code = document.querySelector<HTMLElement>('[data-source] code')!
const original = code.cloneNode(true)
let dispose: (() => void) | undefined

function render() {
  dispose?.()
  code.replaceChildren(...original.cloneNode(true).childNodes)
  dispose = mount(entry, source => { code.textContent = source })
}

stageTools(stage)
document.querySelector('#controls-title span')!.textContent = entry.controlsTitle ?? 'Controls'
document.getElementById('reset')!.onclick = render
window.addEventListener('pagehide', () => dispose?.())
window.addEventListener('pageshow', event => { if (event.persisted) render() })
render()
