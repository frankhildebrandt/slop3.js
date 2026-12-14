import { RendererSwitch } from 'slop3.js/render/backend'
import { performanceDevice } from '../../../examples/render-backend.js'
import { modeControl } from '../../../demo/mode.js'
import { models } from './models.js'
import { landscapes } from './landscapes.js'

function show() {
  const page = new AbortController()
  const { signal } = page
  window.addEventListener('pagehide', () => page.abort(), { once: true, signal })
  const preferences = matchMedia('(prefers-reduced-motion: reduce)')
  const toggles = document.querySelectorAll<HTMLButtonElement>('[data-motion]')
  const rotation = { x: 0, y: 0 }
  let playing = !preferences.matches
  const refreshGl = landscapes('webgl2', undefined, signal, () => playing)
  let refresh: (() => void) | undefined

  const renderer = new RendererSwitch({
    async webgpu(session, fallback) {
      const fail = (reason: unknown) => { fallback(reason).catch(failed) }
      const device = await performanceDevice(session, fail)
      session.throwIfAborted()
      const update = landscapes('webgpu', device, session, () => playing, fail)
      const redraw = await models(device, session, () => playing, fail, rotation)
      if (!session.aborted) {
        refresh = () => { update(); redraw?.() }
        control.report('webgpu')
      }
    },
    async webgl2(session) {
      control.report('loading')
      const update = landscapes('webgpu', undefined, session, () => playing)
      const redraw = await models(undefined, session, () => playing, failed, rotation)
      if (!session.aborted) {
        refresh = () => { update(); redraw?.() }
        control.report('webgl2')
      }
    },
  })
  function failed() {
    if (!signal.aborted) control.report('static')
  }
  signal.addEventListener('abort', () => renderer.dispose())
  const control = modeControl(signal, mode => renderer.select(mode).catch(failed))
  renderer.select(control.mode).catch(failed)

  function play(value: boolean) {
    playing = value
    for (const toggle of toggles) {
      const what = toggle.closest('[data-chapter]') ? 'all scenes' : 'animation'
      toggle.setAttribute('aria-label', (value ? 'Pause ' : 'Play ') + what)
      toggle.dataset.motion = value ? 'playing' : 'paused'
    }
    if (playing) {
      refreshGl()
      refresh?.()
    }
  }
  play(playing)
  for (const toggle of toggles) toggle.addEventListener('click', () => play(!playing), { signal })
  preferences.addEventListener('change', () => play(!preferences.matches), { signal })
}
show()
window.addEventListener('pageshow', event => { if (event.persisted) show() })
