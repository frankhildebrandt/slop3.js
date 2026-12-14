import type { RenderApi, RenderMode } from 'slop3.js/render/backend'

const key = 'slop3.renderer'

function preference(): RenderMode {
  try {
    if (localStorage.getItem(key) === 'fallback') return 'fallback'
  } catch { /* Storage may be disabled. */ }
  return 'performance'
}

/** Remember the user's preference separately from the API that actually started. */
export function modeControl(signal: AbortSignal, change: (mode: RenderMode) => void, equivalent = false) {
  const host = document.querySelector<HTMLElement>('[data-renderer]')!
  const group = document.createElement('div')
  group.role = 'group'
  group.setAttribute('aria-label', 'Rendering mode')
  const status = document.createElement('span')
  status.role = 'status'
  const note = document.createElement('small')
  note.textContent = equivalent ? 'WebGL 2 preview. The code shows the WebGPU version.' : ''
  let mode = preference()

  function report(api: RenderApi | 'static' | 'loading') {
    const auto = mode === 'performance' && api === 'webgl2'
    host.dataset.renderer = api
    status.textContent = api === 'webgpu' ? 'WebGPU' : api === 'webgl2' ? 'WebGL 2' + (auto ? ' · Auto' : '')
      : api === 'static' ? (document.querySelector('.hero, .still') ? 'Still image' : 'Unavailable') : 'Starting…'
    const header = document.getElementById('gpu-status')
    if (header) {
      header.textContent = status.textContent
      header.classList.toggle('available', api === 'webgpu' || api === 'webgl2')
    }
    note.hidden = !note.hasChildNodes() || api !== (note.dataset.backend ?? 'webgl2')
    for (const button of group.querySelectorAll('button')) button.ariaPressed = String(mode === button.value)
  }
  function button(value: RenderMode, label: string, title: string) {
    const item = document.createElement('button')
    item.type = 'button'
    item.value = value
    item.textContent = label
    item.title = title
    item.addEventListener('click', () => {
      if (mode === value && host.dataset.renderer !== 'static' &&
          !(mode === 'performance' && host.dataset.renderer === 'webgl2')) return
      mode = value
      try { localStorage.setItem(key, mode) } catch { /* Session only. */ }
      report('loading')
      change(value)
    }, { signal })
    group.append(item)
  }
  button('performance', 'Performance', 'Full quality with WebGPU. Automatically switch to WebGL 2 if needed.')
  button('fallback', 'Fallback', 'Use WebGL 2 directly.')
  host.replaceChildren(group, status, note)
  signal.addEventListener('abort', () => host.replaceChildren())
  report('loading')
  return { mode, report }
}
