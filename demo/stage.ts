import { icon } from './icons.js'

/** Use the same camera reset and keyboard escape in the library and in embedded previews. */
export function stageTools(stage: HTMLElement) {
  const button = stage.querySelector<HTMLButtonElement>('#expand')!
  let position = 0
  function expand(open: boolean) {
    if (open) position = window.scrollY
    stage.classList.toggle('expanded', open)
    if (!open) window.scrollTo({ top: position, behavior: 'instant' })
    button.title = open ? 'Exit expanded view' : 'Expand view'
    button.setAttribute('aria-label', button.title)
    button.setAttribute('aria-expanded', String(open))
    button.innerHTML = icon(open ? 'shrink' : 'expand')
  }
  button.onclick = () => expand(!stage.classList.contains('expanded'))
  stage.querySelector<HTMLButtonElement>('#home')!.onclick = () => {
    stage.querySelector('canvas')?.dispatchEvent(new Event('resetcamera'))
  }
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || document.querySelector('dialog[open]') || !stage.classList.contains('expanded')) return
    expand(false)
    button.focus({ preventScroll: true })
  })
}
