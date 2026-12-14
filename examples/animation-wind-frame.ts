import { WindFrame } from 'slop3.js/animation/wind-frame'

export function movingWind() {
  const wind = new WindFrame(.7)
  return (angle: number, seconds: number, anchor: readonly [number, number]) =>
    wind.sample([Math.cos(angle), Math.sin(angle)], seconds, anchor)
}
