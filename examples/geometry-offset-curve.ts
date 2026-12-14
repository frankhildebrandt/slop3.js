import { offsetCurve, offsetPoint } from 'slop3.js/geometry/offset-curve'

export function rails(width = 64, climb = 70, bend = 98) {
  const samples = offsetCurve(t => [
    (t - .5) * 500, (t - .5) * climb, bend * Math.sin(2 * Math.PI * t),
  ], 48)
  return samples.map(row => ({
    left: offsetPoint(row, -width / 2, 4),
    right: offsetPoint(row, width / 2, 4),
    tie: [offsetPoint(row, -width * .7), offsetPoint(row, width * .7)],
  }))
}
