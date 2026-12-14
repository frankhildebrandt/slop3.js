import { CaptureSchedule, captureSize } from 'slop3.js/three/capture'
import type { Camera } from 'three'

export function mirror(width: number, height: number, limit: number) {
  const size = captureSize(width, height, { width: limit, height: limit * 9 / 16, scale: .66 })
  const clock = new CaptureSchedule({ moving: 1 / 20, still: 1 / 8, maxWait: .25 })
  return (eye: Camera, seconds: number, busy: boolean, draw: (w: number, h: number) => number) => {
    if (!clock.due(eye, seconds, !busy)) return false
    const costMs = draw(...size)
    clock.record(eye, seconds, costMs)
    return true
  }
}
