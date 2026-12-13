import pkg from '../package.json' with { type: 'json' }
import { demos, recipe, runtime } from './catalog.js'
import { icon, type Icon } from './icons.js'
import { mount } from './runtime.js'

const byId = (id: string) => document.getElementById(id)!
const examples = import.meta.glob<string>('../examples/*.ts', { query: '?raw', import: 'default', eager: true })
const nav = document.querySelector('nav')!
const dialog = document.querySelector('dialog')!
const code = dialog.querySelector('code')!
const stage = byId('stage')

for (const element of document.querySelectorAll<HTMLElement>('[data-icon]')) {
  element.insertAdjacentHTML('afterbegin', icon(element.dataset.icon as Icon))
}

byId('version').textContent = 'v' + pkg.version
if (import.meta.env.MODE === 'site') {
  const brand = document.querySelector<HTMLAnchorElement>('.brand')!
  brand.href = '../'
  brand.title = 'Back to the slop3.js website'
}

async function checkWebGPU() {
  const available = await navigator.gpu?.requestAdapter().catch(() => null)
  const status = byId('gpu-status')
  status.classList.toggle('available', !!available)
  status.textContent = available ? 'WebGPU ready' : 'WebGPU unavailable'
}
void checkWebGPU()

for (const group of new Set(demos.map(demo => demo.group))) {
  const title = document.createElement('h2')
  title.textContent = group
  nav.append(title)
  for (const demo of demos.filter(demo => demo.group === group)) {
    const link = document.createElement('a')
    link.href = '#' + demo.id
    link.innerHTML = icon(demo.icon) + demo.title
    nav.append(link)
  }
}

function revealCurrent() {
  nav.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
}

function menu(open: boolean) {
  byId('menu').setAttribute('aria-expanded', String(open))
  document.body.classList.toggle('menu-open', open)
  if (open) revealCurrent()
}
byId('menu').onclick = () => menu(!document.body.classList.contains('menu-open'))
nav.onclick = () => menu(false)
document.querySelector('main')!.addEventListener('click', () => menu(false))

function expand(open: boolean) {
  stage.classList.toggle('expanded', open)
  const button = byId('expand')
  button.title = open ? 'Exit expanded view' : 'Expand view'
  button.setAttribute('aria-label', button.title)
  button.innerHTML = icon(open ? 'shrink' : 'expand')
}
byId('expand').onclick = () => expand(!stage.classList.contains('expanded'))
byId('home').onclick = () => stage.querySelector('canvas')?.dispatchEvent(new Event('resetcamera'))

const initial = demos.find(demo => demo.id === 'voxel/surfaces')!
let current = initial
let exampleCode: string
let dispose: (() => void) | undefined
function render() {
  dispose?.()
  current = demos.find(demo => demo.id === location.hash.slice(1)) ?? initial
  const { id, title, description } = current
  document.title = title + ' · slop3.js'
  document.querySelector('h1')!.textContent = title
  byId('runtime').textContent = runtime(current)
  byId('description').textContent = description
  for (const link of nav.querySelectorAll('a')) {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  revealCurrent()
  stage.dataset.scene = id
  byId('controls-label').textContent = current.controlsTitle ?? 'Controls'
  exampleCode = examples['../' + recipe(current).example]
  dispose = mount(current, code => { exampleCode = code })
}

byId('example').onclick = () => {
  const entry = recipe(current)
  byId('example-title').textContent = entry.import
  byId('copy').innerHTML = icon('copy') + 'Copy'
  code.textContent = exampleCode
  byId('contract').textContent = entry.contract
  dialog.showModal()
  code.parentElement!.scrollTo(0, 0)
}
byId('close').onclick = () => dialog.close()
byId('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(code.textContent!)
    byId('copy').textContent = 'Copied!'
  } catch {
    getSelection()?.selectAllChildren(code)
    byId('copy').textContent = 'Copy selection'
  }
}
byId('reset').onclick = render
window.addEventListener('hashchange', () => {
  dialog.close()
  menu(false)
  window.scrollTo(0, 0)
  render()
})
window.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]')) return
  if (event.key === 'Escape') {
    expand(false)
    menu(false)
  }
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement ||
    event.metaKey || event.ctrlKey || event.altKey) return
  const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
  if (step) location.hash = demos[(demos.indexOf(current) + step + demos.length) % demos.length].id
})
render()
