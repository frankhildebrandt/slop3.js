/** Suspend the frame loop and expose the poster until the browser restores the context. */
export function recover(canvas: HTMLCanvasElement, signal: AbortSignal, restart: () => void) {
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    canvas.dataset.contextLost = ''
    canvas.ariaBusy = 'true'
    const surface = canvas.closest<HTMLElement>('#viewport') ?? canvas
    delete surface.dataset.ready
  }, { signal })
  canvas.addEventListener('webglcontextrestored', () => {
    delete canvas.dataset.contextLost
    canvas.removeAttribute('aria-busy')
    restart()
  }, { signal })
}

/** A frame may fail before the browser dispatches webglcontextlost. Keep its restore listener alive. */
export function awaitingRestore(canvas: HTMLCanvasElement) {
  return canvas.dataset.backend === 'webgl2' && canvas.getContext('webgl2')?.isContextLost()
}
