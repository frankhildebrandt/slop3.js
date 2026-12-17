/** A new backend needs a new canvas. Preserve focus on the keyboard-controlled model. */
export function fresh(canvas: HTMLCanvasElement) {
  const next = canvas.cloneNode(false) as HTMLCanvasElement
  delete next.dataset.ready
  delete next.dataset.contextLost
  next.removeAttribute('aria-busy')
  const focused = document.activeElement === canvas
  canvas.replaceWith(next)
  if (focused) next.focus({ preventScroll: true })
  return next
}

/** Return departing canvases before handing out slots from the same observation. */
export function nearbyCanvases(enter: (item: HTMLElement) => void, leave: (item: HTMLElement) => void, rootMargin = '0px') {
  return new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting && target instanceof HTMLElement) leave(target)
    }
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting && target instanceof HTMLElement) enter(target)
    }
  }, { rootMargin })
}

function retire(gl: WebGL2RenderingContext) {
  if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext()
}

/** WebKit counts lost contexts against its limit. Reuse canvases with the same framebuffer attributes. */
export class GlCanvases {
  private readonly idle = new Set<WebGL2RenderingContext>()

  constructor(private readonly signal: AbortSignal, private readonly key: 'model' | 'landscape') {
    signal.addEventListener('abort', () => {
      this.idle.forEach(retire)
      this.idle.clear()
    })
  }

  take(slot: HTMLCanvasElement) {
    for (const gl of this.idle) {
      this.idle.delete(gl)
      if (gl.isContextLost()) continue
      const canvas = gl.canvas as HTMLCanvasElement
      canvas.dataset[this.key] = slot.dataset[this.key]!
      slot.replaceWith(canvas)
      return canvas
    }
    return fresh(slot)
  }

  /** Return only after deleting the view's programs, buffers and attachments. */
  release(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2')
    if (!gl || gl.isContextLost()) return
    if (this.signal.aborted) return retire(gl)
    fresh(canvas)
    canvas.width = canvas.height = 1
    this.idle.add(gl)
  }
}
