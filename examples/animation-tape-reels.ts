import { tapeReels } from 'slop3.js/animation/tape-reels'

/** Feed a ribbon across a winding bench and run it back to the supply reel. */
export function windingBench(seconds: number, turns = 8) {
  const progress = .5 - .5 * Math.cos(seconds * Math.PI / 6)
  return tapeReels(28, 94, turns, progress)
}
