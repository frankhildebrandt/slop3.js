import { paperFlight } from 'slop3.js/animation/paper-flight'

/** Release one page at a time. Sample directly from a clock and draw the furthest sheet first. */
export function pages(seconds: number, spread: number) {
  return Array.from({ length: 14 }, (_, i) => {
    const progress = (seconds / 6 + i / 14) % 1
    return paperFlight(progress, 2.4 * i, spread * Math.sin(i * 3.8))
  }).sort((a, b) => a.z - b.z)
}
