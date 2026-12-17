import { RendererSwitch } from 'slop3.js/render/backend'
import { performanceDevice } from '../../../examples/render-backend.js'
import { rangeTouch } from '../../../demo/range-touch.js'
import { modeControl } from '../../../demo/mode.js'
import type { Frame } from '../../../demo/gpu/effects/render.js'
import { keepPosition, type Chapter } from './position.js'
import { models } from './models.js'
import { landscapes } from './landscapes.js'

interface Bookmark {
  chapter: Chapter
  frame?: Frame
  playing: boolean
  follow: boolean
}

function show() {
  const page = new AbortController()
  const { signal } = page
  const preferences = matchMedia('(prefers-reduced-motion: reduce)')
  const toggles = document.querySelectorAll<HTMLButtonElement>('[data-motion]')
  const gallery = document.getElementById('scenes')!
  for (const dial of gallery.querySelectorAll<HTMLInputElement>('[data-dial]')) rangeTouch(dial, signal)
  const saved: Bookmark | undefined = history.state?.gallery
  const { still, visible } = keepPosition(gallery, preferences, signal, saved?.chapter)
  const rotation = { x: 0, y: 0 }
  const frames = new Map<string, Frame>()
  let playing = !preferences.matches && (saved?.playing ?? true)
  let refresh: (() => void) | undefined

  function follow(id: string) {
    return document.getElementById('scene-' + id)?.querySelector<HTMLButtonElement>('[data-follow]')
  }
  if (saved?.frame) {
    const button = follow(saved.chapter.id)
    if (button) button.disabled = saved.follow
    frames.set(saved.chapter.id, saved.frame)
  }

  window.addEventListener('pagehide', () => {
    const chapter = visible()
    page.abort()
    if (chapter || history.state?.gallery) {
      const bookmark: Bookmark | undefined = chapter && {
        chapter, playing, frame: frames.get(chapter.id), follow: follow(chapter.id)?.disabled ?? true,
      }
      history.replaceState({ ...history.state, gallery: bookmark }, '')
    }
  }, { once: true, signal })

  const renderer = new RendererSwitch({
    async webgpu(session, fallback) {
      still(false)
      const fail = (reason: unknown) => { fallback(reason).catch(failed) }
      const device = await performanceDevice(session, fail)
      session.throwIfAborted()
      const update = landscapes(device, session, frames, () => playing, fail)
      const redraw = await models(device, session, () => playing, fail, rotation)
      if (!session.aborted) {
        refresh = () => { update(); redraw?.() }
        control.report('webgpu')
      }
    },
    async webgl2(session) {
      still(false)
      control.report('loading')
      const update = landscapes(undefined, session, frames, () => playing)
      const redraw = await models(undefined, session, () => playing, failed, rotation)
      if (!session.aborted) {
        refresh = () => { update(); redraw?.() }
        control.report('webgl2')
      }
    },
  })

  function failed() {
    if (signal.aborted) return
    still(true)
    control.report('static')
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
    for (const reset of gallery.querySelectorAll<HTMLButtonElement>('[data-follow]')) {
      reset.ariaLabel = reset.title = playing ? 'Follow scrolling again' : 'Reset control'
    }
    if (playing) refresh?.()
  }
  play(playing)
  for (const toggle of toggles) toggle.addEventListener('click', () => play(!playing), { signal })
  preferences.addEventListener('change', () => play(!preferences.matches), { signal })
}
show()
window.addEventListener('pageshow', event => { if (event.persisted) show() })
