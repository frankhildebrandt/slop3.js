import { PointerLock } from 'slop3.js/input/pointer-lock'

export function pointerMode(canvas: HTMLCanvasElement, state: (mode: string) => void) {
  const lock = new PointerLock(canvas, {
    locked: () => state('locked'),
    lost: () => state('paused'),
    unavailable: () => state('drag'),
  })
  return { request: () => lock.request(), supported: lock.supported, dispose: () => lock.dispose() }
}
