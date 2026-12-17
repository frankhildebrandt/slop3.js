export type CanvasMode = 'lock' | 'drag'

export interface CanvasEvents {
  look(dx: number, dy: number): void
  blur?(): void
  wheel?(step: number): void
  down?(event: MouseEvent): void
  up?(event: MouseEvent): void
  keyDown?(event: KeyboardEvent): void
  keyUp?(event: KeyboardEvent): void
}

/** Detect editable controls before handling gameplay shortcuts. */
export function isEditableTarget(target: EventTarget | null) {
  return typeof HTMLElement !== 'undefined' && target instanceof HTMLElement
    && Boolean(target.closest('input,textarea,select,[contenteditable]'))
}

/** Route canvas input to one active consumer. Pointer lock is acquired separately. */
export class CanvasControls {
  private control: CanvasMode | null = null
  private readonly lifetime = new AbortController()
  private drag?: { x: number, y: number }

  constructor(private readonly canvas: HTMLCanvasElement, private readonly events: CanvasEvents) {
    const { signal } = this.lifetime
    window.addEventListener('keydown', event => {
      if (this.control && !isEditableTarget(event.target)) events.keyDown?.(event)
    }, { signal })
    window.addEventListener('keyup', event => { if (this.control) events.keyUp?.(event) }, { signal })
    window.addEventListener('blur', this.blur, { signal })
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.blur() }, { signal })
    canvas.addEventListener('mousedown', this.down, { signal })
    window.addEventListener('mouseup', event => {
      if (event.button === 0) this.clear()
      if (this.control === 'lock') events.up?.(event)
    }, { signal })
    document.addEventListener('mousemove', this.move, { signal })
    canvas.addEventListener('contextmenu', event => { if (this.control) event.preventDefault() }, { signal })
    canvas.addEventListener('wheel', event => {
      if (!this.control || !events.wheel) return
      event.preventDefault()
      if (event.deltaY) events.wheel(Math.sign(event.deltaY))
    }, { passive: false, signal })
  }

  get mode() { return this.control }

  activate(mode: CanvasMode | null) {
    this.control = mode
    this.clear()
    if (mode) this.canvas.focus({ preventScroll: true })
  }

  clear() { this.drag = undefined }

  dispose() {
    this.activate(null)
    this.lifetime.abort()
  }

  private blur = () => {
    this.clear()
    this.events.blur?.()
  }

  private down = (event: MouseEvent) => {
    if (!this.control) return
    event.preventDefault()
    if (this.control === 'drag') {
      if (event.button === 0) this.drag = { x: event.clientX, y: event.clientY }
    } else if (document.pointerLockElement === this.canvas) this.events.down?.(event)
  }

  private move = (event: MouseEvent) => {
    if (this.control === 'lock' && document.pointerLockElement === this.canvas) {
      this.events.look(event.movementX, event.movementY)
    } else if (this.control === 'drag' && this.drag) {
      if (!(event.buttons & 1)) return this.clear()
      const { x, y } = this.drag
      this.drag = { x: event.clientX, y: event.clientY }
      this.events.look(event.clientX - x, event.clientY - y)
    }
  }
}
