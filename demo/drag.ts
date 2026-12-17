/** Leave the initial movement to the browser until a touch clearly travels across the page. */
export function horizontalDrag(dx: number, dy: number) {
  return Math.abs(dx) > Math.max(8, Math.abs(dy))
}

/** Use the full drag in expanded views. Inline canvases share vertical swipes with the page. */
export function dragCanvas(canvas: HTMLCanvasElement, signal: AbortSignal, move: (dx: number, dy: number) => void,
  accept?: (event: PointerEvent) => boolean) {
  let x = 0, y = 0, waiting = false
  let pointer: number | undefined
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || (accept && !accept(event))) return
    canvas.setPointerCapture(event.pointerId)
    pointer = event.pointerId
    waiting = event.pointerType === 'touch' && !canvas.closest('.expanded')
    x = event.clientX
    y = event.clientY
  }, { signal })
  canvas.addEventListener('lostpointercapture', event => {
    if (pointer === event.pointerId) pointer = undefined
  }, { signal })
  canvas.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return
    const dx = event.clientX - x, dy = event.clientY - y
    if (waiting && !horizontalDrag(dx, dy)) return
    waiting = false
    x = event.clientX
    y = event.clientY
    move(dx, dy)
  }, { signal })
}
