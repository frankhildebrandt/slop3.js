import { tornEdge } from 'slop3.js/geometry/torn-edge'

/** Walk the same seam in opposite directions to close the left and right outlines. */
export function splitSheet(seed: number, grain: number) {
  const profile = tornEdge(150, seed, grain)
  const seam = Array.from(profile, (d, i) => [48 * d, 2 * i - 150] as const)
  return {
    left: [[-210, -150], ...seam, [-210, 150]],
    right: [[210, 150], ...seam.slice().reverse(), [210, -150]],
  } as const
}
