import { horizontalDrag } from './drag.js'

/** A native range can change on contact, before the browser recognizes a vertical pan. */
export function rangeTouch(input: HTMLInputElement, signal?: AbortSignal) {
  let touch: { id: number, x: number, y: number, before: string, value?: string } | undefined

  function commit(event: PointerEvent) {
    if (touch?.id !== event.pointerId) return
    const { value } = touch
    touch = undefined
    if (value === undefined || value === input.value) return
    input.value = value
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }

  input.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && event.isPrimary) {
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY, before: input.value }
    }
  }, { signal })
  input.addEventListener('input', event => {
    if (!touch || !event.isTrusted) return
    touch.value = input.value
    input.value = touch.before
    event.stopImmediatePropagation()
  }, { capture: true, signal })
  input.addEventListener('pointermove', event => {
    if (touch && horizontalDrag(event.clientX - touch.x, event.clientY - touch.y)) commit(event)
  }, { signal })
  input.addEventListener('pointerup', commit, { signal })
  input.addEventListener('pointercancel', event => {
    if (touch?.id === event.pointerId) touch = undefined
  }, { signal })
}
